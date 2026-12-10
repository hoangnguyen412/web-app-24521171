import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useRealtimeRoom } from "./useRealtimeRoom.js";

const clients = [];
vi.mock("pusher-js", () => ({
  default: class {
    constructor() {
      this.subscribe = vi.fn((name) => ({
        name,
        bind: vi.fn(),
        unbind: vi.fn(),
      }));
      this.unsubscribe = vi.fn();
      this.disconnect = vi.fn();
      this.connection = { bind: vi.fn(), unbind: vi.fn() };
      clients.push(this);
    }
  },
}));
beforeEach(() => {
  clients.length = 0;
  vi.stubEnv("VITE_PUSHER_KEY", "public-key");
  vi.stubEnv("VITE_PUSHER_CLUSTER", "ap1");
});
afterEach(() => vi.unstubAllEnvs());
it("keeps one Pusher client while switching rooms and cleans subscriptions", () => {
  const user = { uid: "u1", getIdToken: vi.fn() },
    callback = vi.fn();
  const { rerender, unmount } = renderHook(
    ({ roomId }) => useRealtimeRoom(roomId, user, callback),
    { initialProps: { roomId: "community-appeal" } },
  );
  expect(clients).toHaveLength(1);
  expect(clients[0].subscribe).toHaveBeenCalledWith(
    "private-room-community-appeal",
  );
  act(() => rerender({ roomId: "hen-ho-nhung-khong-yeu" }));
  expect(clients).toHaveLength(1);
  expect(clients[0].unsubscribe).toHaveBeenCalledWith(
    "private-room-community-appeal",
  );
  expect(clients[0].subscribe).toHaveBeenCalledWith(
    "private-room-hen-ho-nhung-khong-yeu",
  );
  unmount();
  expect(clients[0].disconnect).toHaveBeenCalledOnce();
});
