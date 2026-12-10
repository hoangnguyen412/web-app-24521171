import express from "express";
import cors from "cors";
import roomRoutes from "./routes/rooms.js";
import errorHandler from "./middleware/errorHandler.js";
import authenticate from "./middleware/verifyFirebaseToken.js";
import { createPusherClient } from "./services/messageChangeStream.js";
import { roomExists, channelFor } from "./rooms.js";

export function createApp({
  roomsRouter = roomRoutes,
  authMiddleware = authenticate,
  pusherClient = createPusherClient,
  env = process.env,
} = {}) {
  const app = express();
  const allowedOrigin = env.FRONTEND_ORIGIN || "http://localhost:5173";
  app.use(
    cors({
      origin: (origin, callback) =>
        callback(null, !origin || origin === allowedOrigin),
      methods: ["GET", "POST"],
      allowedHeaders: ["Authorization", "Content-Type"],
    }),
  );
  app.use(express.json({ limit: "12kb" }));
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.post(
    "/api/pusher/auth",
    authMiddleware,
    express.urlencoded({ extended: false }),
    (req, res) => {
      const { socket_id: socketId, channel_name: channelName } = req.body || {};
      const roomId =
        typeof channelName === "string" &&
        channelName.startsWith("private-room-")
          ? channelName.slice("private-room-".length)
          : "";
      if (
        !roomExists(roomId) ||
        channelName !== channelFor(roomId) ||
        typeof socketId !== "string" ||
        !/^\d+\.\d+$/.test(socketId)
      )
        return res
          .status(403)
          .json({
            error: {
              code: "CHANNEL_DENIED",
              message: "Channel is not available.",
            },
          });
      const pusher = pusherClient(env);
      if (!pusher)
        return res
          .status(503)
          .json({
            error: {
              code: "PUSHER_UNCONFIGURED",
              message: "Real-time service is unavailable.",
            },
          });
      return res.json(pusher.authorizeChannel(socketId, channelName));
    },
  );
  app.use("/api/v2/rooms", roomsRouter);
  app.use((req, res) =>
    res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Route not found." } }),
  );
  app.use(errorHandler);
  return app;
}

export default createApp();
