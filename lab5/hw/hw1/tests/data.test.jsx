import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { filterReels, validateReels } from "../src/lib/reels.js";
import { useReels } from "../src/hooks/useReels.js";

const reel = (id, player, stage) => ({
  _id: id,
  player,
  stage,
  title: "Demo clip",
  videoSrc: "/media/demo-60fps.mp4",
  sourceFps: 60,
  provenance: {
    kind: "demo",
    video: "Generated with FFmpeg",
    telemetry: "Synthetic fixture",
  },
  telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 },
});
const rows = [
  reel("a", "Himass", "Group stage"),
  reel("b", "TanVuu", "Finals"),
  reel("c", "Himass", "Finals"),
];
afterEach(() => vi.unstubAllGlobals());
describe("derived filtering and data contract", () => {
  it("combines player and stage without mutating the source", () => {
    expect(filterReels(rows, "Himass", "Finals").map((r) => r._id)).toEqual([
      "c",
    ]);
    expect(filterReels(rows, "all", "all")).toEqual(rows);
    expect(filterReels(rows, "TanVuu", "Group stage")).toEqual([]);
    expect(rows).toHaveLength(3);
  });
  it("validates finite telemetry, stable unique IDs, enums, media and provenance", () => {
    expect(validateReels(rows)).toEqual(rows);
    expect(() => validateReels({ reels: rows })).toThrow();
    for (const bad of [
      { ...rows[0], telemetry: { fps: NaN } },
      { ...rows[0], _id: "" },
      { ...rows[0], videoSrc: "javascript:alert(1)" },
      { ...rows[0], provenance: null },
      { ...rows[0], player: "unknown" },
    ]) {
      expect(() => validateReels([bad])).toThrow();
    }
    expect(() => validateReels([rows[0], rows[0]])).toThrow();
    expect(validateReels([])).toEqual([]);
  });
  it("passes AbortSignal and aborts on unmount", async () => {
    let signal;
    vi.stubGlobal(
      "fetch",
      vi.fn((url, options) => {
        signal = options.signal;
        return new Promise(() => {});
      }),
    );
    const { unmount } = renderHook(() => useReels("/fixtures/reels.json"));
    expect(signal).toBeInstanceOf(AbortSignal);
    unmount();
    expect(signal.aborted).toBe(true);
  });
  it("loads a validated response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => rows }),
    );
    const { result } = renderHook(() => useReels("/api/v2/reels"));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.reels).toEqual(rows);
  });
  it("shows failure and retries without silent demo fallback", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true, json: async () => [] });
    vi.stubGlobal("fetch", fetcher);
    const { result } = renderHook(() => useReels("/api/v2/reels"));
    await waitFor(() => expect(result.current.status).toBe("error"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][0]).toBe("/api/v2/reels");
  });
  it("ignores an obsolete response after a new request", async () => {
    let resolveOld;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              resolveOld = resolve;
            }),
        )
        .mockResolvedValueOnce({ ok: true, json: async () => [rows[1]] }),
    );
    const { result, rerender } = renderHook(({ url }) => useReels(url), {
      initialProps: { url: "/old" },
    });
    rerender({ url: "/new" });
    await waitFor(() => expect(result.current.reels[0]._id).toBe("b"));
    await act(async () =>
      resolveOld({ ok: true, json: async () => [rows[0]] }),
    );
    expect(result.current.reels[0]._id).toBe("b");
  });
});
