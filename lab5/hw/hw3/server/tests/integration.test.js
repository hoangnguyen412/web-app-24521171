import assert from "node:assert/strict";
import { test } from "node:test";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import { createApp } from "../app.js";
import { createRoomRouter } from "../routes/rooms.js";
import { Message } from "../models/Message.js";
import { startMessageChangeStream } from "../services/messageChangeStream.js";
import { createFirebaseAuthMiddleware } from "../middleware/verifyFirebaseToken.js";

test("real replica-set persistence, room isolation, private auth and 20 scoped broadcasts", async () => {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  let server, stream;
  try {
    await mongoose.connect(mongo.getUri());
    const auth = createFirebaseAuthMiddleware(async (token) =>
      token === "test-user"
        ? { uid: "u1", name: "Member" }
        : Promise.reject(new Error("bad token")),
    );
    const events = [];
    stream = startMessageChangeStream({
      MessageModel: Message,
      pusher: { trigger: async (...args) => events.push(args) },
      logger: {
        warn() {},
        error(error) {
          throw error;
        },
      },
    });
    const app = createApp({
      roomsRouter: createRoomRouter({ authMiddleware: auth }),
      authMiddleware: auth,
      pusherClient: () => ({
        authorizeChannel: (socket, channel) => ({
          auth: `${socket}:${channel}`,
        }),
      }),
    });
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    const post = (room, text, token = "test-user") =>
      fetch(`${base}/api/v2/rooms/${room}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });
    assert.equal((await post("community-appeal", "No", "bad")).status, 401);
    assert.equal((await post("wrong", "No")).status, 400);
    assert.equal((await post("community-appeal", "")).status, 400);
    for (let i = 0; i < 20; i++)
      assert.equal(
        (
          await post(
            i % 2 ? "hen-ho-nhung-khong-yeu" : "community-appeal",
            `Message ${i}`,
          )
        ).status,
        201,
      );
    const history = async (room) =>
      await (
        await fetch(`${base}/api/v2/rooms/${room}/messages`, {
          headers: { Authorization: "Bearer test-user" },
        })
      ).json();
    assert.equal((await history("community-appeal")).length, 10);
    assert.equal((await history("hen-ho-nhung-khong-yeu")).length, 10);
    assert.equal(await Message.countDocuments(), 20);
    for (let i = 0; i < 40 && events.length < 20; i++)
      await new Promise((resolve) => setTimeout(resolve, 25));
    assert.equal(events.length, 20);
    assert.equal(
      events.filter((event) => event[0] === "private-room-community-appeal")
        .length,
      10,
    );
    assert.equal(
      events.filter(
        (event) => event[0] === "private-room-hen-ho-nhung-khong-yeu",
      ).length,
      10,
    );
    assert.equal(
      (
        await fetch(`${base}/api/pusher/auth`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: "socket_id=1.2&channel_name=private-room-community-appeal",
        })
      ).status,
      401,
    );
    const authorize = (channel_name) =>
      fetch(`${base}/api/pusher/auth`, {
        method: "POST",
        headers: {
          Authorization: "Bearer test-user",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ socket_id: "1.2", channel_name }),
      });
    assert.equal((await authorize("private-room-unknown")).status, 403);
    assert.equal(
      (await authorize("private-room-community-appeal")).status,
      200,
    );
  } finally {
    await stream?.close();
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongo.stop();
  }
});
