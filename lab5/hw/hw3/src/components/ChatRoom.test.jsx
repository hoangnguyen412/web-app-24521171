import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ChatRoom from "./ChatRoom.jsx";
import { mergeMessages } from "../lib/chat.js";
vi.mock("../auth/AuthContext.js", () => {
  const user = {
    uid: "u1",
    displayName: "Member",
    getIdToken: async () => "test",
  };
  return { useAuth: () => ({ user, logOut: vi.fn() }) };
});
vi.mock("../hooks/useRealtimeRoom.js", () => ({
  useRealtimeRoom: () => "unconfigured",
}));
vi.mock("../lib/api.js", () => ({
  apiRequest: vi.fn(async (path) =>
    path.includes("hen-ho")
      ? [
          {
            _id: "b",
            roomId: "hen-ho-nhung-khong-yeu",
            senderUid: "u2",
            senderName: "Other",
            text: "Second room",
            createdAt: new Date().toISOString(),
          },
        ]
      : [
          {
            _id: "a",
            roomId: "community-appeal",
            senderUid: "u2",
            senderName: "Other",
            text: "First room",
            createdAt: new Date().toISOString(),
          },
        ],
  ),
}));
it("switches rooms without showing prior room messages and toggles aria-expanded", async () => {
  const { container } = render(<ChatRoom />);
  await screen.findByText("First room");
  const drawer = container.querySelector(".drawer-toggle");
  fireEvent.click(drawer);
  expect(drawer).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(
    screen.getAllByRole("button", { name: "Hen Ho Nhung Khong Yeu" })[0],
  );
  await screen.findByText("Second room");
  await waitFor(() =>
    expect(screen.queryByText("First room")).not.toBeInTheDocument(),
  );
  expect(drawer).toHaveAttribute("aria-expanded", "false");
});
it("deduplicates messages by stable _id", () => {
  expect(
    mergeMessages(
      [{ _id: "x", createdAt: "2026-01-01" }],
      [{ _id: "x", createdAt: "2026-01-01" }],
    ),
  ).toHaveLength(1);
});
