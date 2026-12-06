import { useEffect, useRef, useState } from "react";

export function ReelVideo({ src, title, isDemo = true }) {
  const videoRef = useRef(null);
  const visibleRef = useRef(false);
  const mountedRef = useRef(false);
  const requestRef = useRef(0);
  const manualPauseRef = useRef(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [notice, setNotice] = useState("");

  function pauseVideo() {
    requestRef.current += 1;
    videoRef.current?.pause();
    if (mountedRef.current) setPlaying(false);
  }

  function playVideo() {
    const video = videoRef.current;
    if (!video || !visibleRef.current || document.hidden) return;
    const request = ++requestRef.current;
    video
      .play()
      .then(() => {
        if (
          !mountedRef.current ||
          !visibleRef.current ||
          document.hidden ||
          manualPauseRef.current
        ) {
          video.pause();
          return;
        }
        if (request !== requestRef.current) return;
        setPlaying(true);
        setNotice("");
      })
      .catch(() => {
        if (mountedRef.current && request === requestRef.current) {
          setPlaying(false);
          setNotice(
            "Playback unavailable. Press play to retry, or check the media source.",
          );
        }
      });
  }

  useEffect(() => {
    mountedRef.current = true;
    const video = videoRef.current;
    const onVisibilityChange = () => {
      if (document.hidden) pauseVideo();
      else if (visibleRef.current && !manualPauseRef.current) playVideo();
    };
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              visibleRef.current =
                entry.isIntersecting && entry.intersectionRatio >= 0.65;
              if (visibleRef.current && !manualPauseRef.current) playVideo();
              else pauseVideo();
            },
            { root: video.closest(".feed"), threshold: [0, 0.65, 1] },
          )
        : null;
    if (observer) observer.observe(video);
    else visibleRef.current = true; // Manual playback remains available in older browsers.
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      mountedRef.current = false;
      visibleRef.current = false;
      requestRef.current += 1;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      video.pause();
    };
    // This component is keyed by reel ID and its source is fixed for its lifetime.
    // Callbacks read refs so observer/visibility subscriptions need no render-time state.
  }, [src]);

  function togglePlayback() {
    if (playing) {
      manualPauseRef.current = true;
      pauseVideo();
    } else {
      manualPauseRef.current = false;
      playVideo();
    }
  }

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        loop
        muted={muted}
        playsInline
        preload="metadata"
        aria-label={`${isDemo ? "Synthetic demo video" : "Source video"}: ${title}`}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setNotice(
            "Media could not load. Check the source and press play to retry.",
          );
        }}
      />
      <div className="video-controls">
        <button
          type="button"
          aria-label={`${playing ? "Pause" : "Play"} ${title}`}
          aria-pressed={playing}
          onClick={togglePlayback}
        >
          {playing ? "Ⅱ Pause" : "▷ Play"}
        </button>
        <button
          type="button"
          aria-label={`${muted ? "Unmute" : "Mute"} ${title}`}
          aria-pressed={muted}
          onClick={() => setMuted((value) => !value)}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
      </div>
      {notice && (
        <p role="status" className="playback-notice">
          {notice}
        </p>
      )}
    </>
  );
}
