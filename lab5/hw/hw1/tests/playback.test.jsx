import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ReelVideo } from "../src/components/ReelVideo.jsx";

let intersect, disconnect, play, pause;
beforeEach(() => {
  disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback) {
        intersect = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  pause = vi
    .spyOn(HTMLMediaElement.prototype, "pause")
    .mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const props = { src: "/media/demo-60fps.mp4", title: "Demo clip" };
it("plays only at the visibility threshold, pauses offscreen, disconnects on unmount", async () => {
  const { unmount } = render(<ReelVideo {...props} />);
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 0.8 }]),
  );
  expect(play).toHaveBeenCalledTimes(1);
  act(() => intersect([{ isIntersecting: false, intersectionRatio: 0 }]));
  expect(pause).toHaveBeenCalled();
  unmount();
  expect(disconnect).toHaveBeenCalled();
});
it("catches autoplay rejection and allows an explicit play retry", async () => {
  play.mockRejectedValueOnce(new Error("Autoplay blocked"));
  render(<ReelVideo {...props} />);
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 0.9 }]),
  );
  expect(screen.getByRole("status")).toHaveTextContent("Press play");
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Play Demo clip" })),
  );
  expect(play).toHaveBeenCalledTimes(2);
});
it("respects manual pause when the observer fires again and toggles mute", async () => {
  render(<ReelVideo {...props} />);
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 1 }]),
  );
  fireEvent.click(screen.getByRole("button", { name: "Pause Demo clip" }));
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 1 }]),
  );
  expect(play).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Unmute Demo clip" }));
  expect(
    screen.getByRole("button", { name: "Mute Demo clip" }),
  ).toHaveAttribute("aria-pressed", "false");
});
it("pauses when the document is hidden", async () => {
  render(<ReelVideo {...props} />);
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 1 }]),
  );
  const before = pause.mock.calls.length;
  vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  expect(pause.mock.calls.length).toBeGreaterThan(before);
});
it("does not resume a video whose play promise resolves after scrolling away", async () => {
  let resolvePlay;
  play.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolvePlay = resolve;
      }),
  );
  render(<ReelVideo {...props} />);
  act(() => intersect([{ isIntersecting: true, intersectionRatio: 1 }]));
  act(() => intersect([{ isIntersecting: false, intersectionRatio: 0 }]));
  const before = pause.mock.calls.length;
  await act(async () => resolvePlay());
  expect(pause.mock.calls.length).toBeGreaterThan(before);
});

it("does not let an obsolete play completion pause a newer active request", async () => {
  let resolveOld;
  play.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveOld = resolve;
      }),
  );
  render(<ReelVideo {...props} />);
  act(() => intersect([{ isIntersecting: true, intersectionRatio: 1 }]));
  act(() => intersect([{ isIntersecting: false, intersectionRatio: 0 }]));
  await act(async () =>
    intersect([{ isIntersecting: true, intersectionRatio: 1 }]),
  );
  const before = pause.mock.calls.length;
  await act(async () => resolveOld());
  expect(pause.mock.calls.length).toBe(before);
  expect(screen.getByRole("button", { name: "Pause Demo clip" })).toBeVisible();
});

it("provides manual playback without IntersectionObserver", async () => {
  vi.stubGlobal("IntersectionObserver", undefined);
  render(<ReelVideo {...props} />);
  expect(play).not.toHaveBeenCalled();
  await act(async () =>
    fireEvent.click(screen.getByRole("button", { name: "Play Demo clip" })),
  );
  expect(play).toHaveBeenCalledTimes(1);
});
