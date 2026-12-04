# Lab 5 Exercise 3 — Project Rules

## Scope and requirements

- Exercise 3.1 exposes a WebMCP tool named `searchEvidenceClips` for player-specific handcam clips and FPS telemetry.
- The search tool is read-only (`readOnlyHint: true`) and is unregistered when its owning React component unmounts.
- Feature-detect `navigator.modelContext`. If WebMCP is unavailable or registration fails, the ordinary chat and manual evidence search remain usable.
- Exercise 3.2 exposes `sendSupportMessage` as a state-changing WebMCP tool. It must await `requestUserInteraction({ type: 'confirm', ... })` before any API call. Rejection, cancellation, or missing consent support must result in zero write requests.
- Sprint 3 integrates Firebase modular authentication, room-scoped Pusher events backed by MongoDB Change Streams, and both agent tools.
- Preserve one Pusher client per active room. Realtime effects depend on `roomId`, bind stable handlers, and unbind/unsubscribe/disconnect on room change or unmount.
- Use MongoDB Change Stream insert events to publish persisted messages including their `_id`; derive user identity on the server from verified Firebase ID tokens.
- Include `aria-live="polite"`, semantic labels, keyboard-operable controls, and visible focus indicators. Keep layouts usable on mobile and desktop.
- Use CSS Modules for component-specific styling and `lucide-react` icons. Do not add styled-components or phosphor-react.
- Store browser-safe Firebase/Pusher public configuration in Vite variables and server secrets only in `server/.env`; provide examples, never real credentials.

## Project organization

- `src/auth`: Firebase modular Auth provider and login UI.
- `src/hooks`: `useRealtimeRoom` for Pusher lifecycle; `useEvidenceMcp` for WebMCP registration and consent.
- `src/components`: chat, login, and CSS Module evidence panel.
- `src/data`: sample evidence clips and FPS telemetry used by the read-only search.
- `src/lib`: authenticated API requests and Firebase client setup.
- `server/models`, `server/routes`, `server/middleware`, `server/services`: Mongoose schema, authenticated chat API, token verification, and Change Stream publisher.
- `public/llms.txt`: API contract, limits, and agent security guidance.

## Implementation principles

- Do not mutate or trust identity fields supplied by a browser or agent; accept only message text and derive UID/name from the verified token.
- For an agent-originated write, confirmation precedes token-backed network I/O. Do not silently fall back to sending if the approval API is missing.
- Keep WebMCP tool callbacks current through refs so incoming chat messages do not re-register tools.
- Query evidence as a pure filter over the supplied clip data. Do not expose write operations through the evidence search tool.
- Keep errors understandable and do not let missing optional WebMCP support prevent normal web usage.
- Update this directory's WBS and README when implementation state or verification changes. Do not modify Ex0, Ex1, or Ex2 source files while working here.
