# HW2 two-column code contract

| Browser agent interface | Human and safety interface |
| --- | --- |
| `queryEvidenceTelemetry({ reelId })`, readOnlyHint true; returns demo fps, recoil, sync and provenance from the API. | Viewer lists the same API records with a visible DEMO label and inspectable clip. |
| `compareBanTimeline({ reelId })`, readOnlyHint true; returns `unavailable` because verified official timestamps and handcam proof are absent. | UI never represents synthetic clips as real ban evidence. |
| `draftCommunityAppeal({ reelId, verifiedData })`, readOnlyHint false, strict JSON schema and Zod parse. | Consent occurs before local staging; rejection or absent consent stages nothing. No server appeal write endpoint exists. |
| Registration in `useEffect`; cleanup through AbortSignal on current WebMCP or `unregisterTool(name)` on legacy. | Unsupported WebMCP shows a fallback notice; manual viewing and notes remain usable. |
| Read-only limiter: 100 calls per rolling minute per page session. | Chat notes render as React text. They never invoke agent tools or bypass validation, consent or rate limits. |
| `public/llms.txt` describes endpoints and policies. | `public/robots.txt` allows discovery files, disallows API and raw fixture crawling. |
