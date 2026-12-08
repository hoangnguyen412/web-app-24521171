# HW1 — Project rules

## Authority and scope
- Requirements: supplied Homework 1 image and Code Contract Slide 30; HW2/3 and Slides 31/32 are excluded. Work only in `lab5/hw/hw1`.
- Deliver React JSX frontend and Express 5/Mongoose 8 backend. Demo persistence must use MongoDB; static fixtures only seed explicitly labeled synthetic records.
- Workflow: Contract → Fail Test → Implement → Refactor. Record actual checks and failures; commit scoped atomic changes for setup, documentation, feed, playback, HUD, filtering, accessibility.

## Frontend acceptance contract
- A vertical reels feed has a 100dvh scroll container, vertical mandatory scroll-snap and stable `_id` React keys.
- IntersectionObserver selects visible playback; pause offscreen, hidden-tab and unmounted media. Guard `video.play().catch()` including autoplay rejection. Play/pause and mute controls must work by keyboard.
- Support actual 60fps video sources; do not invent captured or measured fps. Show fixture metadata separately from real media metadata. CSS cannot upgrade a source's frame rate.
- Pure CSS `@keyframes` marquee, with reduced-motion and pause support.
- `src/components/RecoilTelemetryHud.jsx` exports `RecoilTelemetryHud({ telemetry, zone })`; destructure `fps`, `verticalRecoilDeg`, `syncOffsetMs`. Calculate `regionalVariance` using `useMemo(() => calcZoneDelta(verticalRecoilDeg, zone), [verticalRecoilDeg, zone])` and display it with units.
- Badge: `fps >= 59.4` NOMINAL; `55 <= fps < 59.4` MARGINAL; `fps < 55` DESYNC. Do not cap NOMINAL at 60; numeric code wins over rounded caption.
- Derive player (Himass/TanVuu) and tournament-stage filtering during rendering using useMemo; never synchronize filtered state through useEffect. Combine filters with AND; support all and empty results.
- Fetch through AbortController with cleanup; loading/error/retry/empty and invalid payload handling. Demo mode is explicit, never a silent fallback after API failure.
- Semantic buttons, meaningful accessible names, `aria-pressed` filter/toggle states, visible focus, keyboard navigation, readable contrast, reduced motion, responsive layouts and touch controls. Target WCAG 2.2 AA; automated checks alone do not establish complete conformance.
- Case context, video and telemetry have provenance. No fabricated handcam, official logs, credentials, signatures, test outcomes or causal claims. Synthetic fixtures must visibly say DEMO.

## Backend contract
- AppealSignature collection: compound unique index `{ reelId: 1, voterHash: 1 }`; server computes SHA-256 fingerprint from trusted request IP and authenticated user UID, never from client-supplied identity.
- Assignment: idempotent `PATCH /api/v2/reels/:id/endorse` using atomic `$inc`; Slide 30: `POST /api/v2/reels/:id/signatures`. Support both routes through one service if backend is implemented.
- Insert `{ reelId, voterHash }` first; successful insert increments EvidenceReel endorsements with `findByIdAndUpdate(id, { $inc: { endorsements: 1 } })`. E11000/code 11000 → HTTP 409, zero increment.
- Exact-once across concurrency AND partial failures requires a MongoDB transaction containing both operations, plus unique index, on a replica set. No client-side counter used as proof. Startup must ensure indexes before serving traffic.
- `GET /api/v2/reels` serves persisted records; `GET /api/v2/reels/:id/telemetry` serves stored telemetry. Writes require trusted server-side identity. The local demo bearer token maps to server-configured `DEMO_USER_UID`; it is not public authentication.
- URI and local token come from environment variables; never commit their actual values. Keep `trust proxy` disabled unless a known proxy topology is configured, since fingerprint depends on `req.ip`.
- Grounded case context includes the September 23, 2026 ban timeline and telemetry provenance. Working repo/demo and Slide 30 traceability are deliverables. Verified handcam evidence remains unavailable; explicitly labeled synthetic media is permitted by user's prompt.
