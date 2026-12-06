import { useEffect, useState } from "react";
import { validateReels } from "../lib/reels.js";

export function useReels(url) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({
    status: "loading",
    reels: [],
    error: "",
  });
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", reels: [], error: "" });
    async function load() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok)
          throw new Error(`Request failed (HTTP ${response.status})`);
        const reels = validateReels(await response.json());
        if (!controller.signal.aborted)
          setState({ status: "ready", reels, error: "" });
      } catch (error) {
        if (!controller.signal.aborted)
          setState({
            status: "error",
            reels: [],
            error: error.message || "Could not load reels",
          });
      }
    }
    load();
    return () => controller.abort();
  }, [url, attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
