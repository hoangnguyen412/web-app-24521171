# Lab 4 → Lab 5 Exercise 3 Migration

## Source review and reuse

Exercise 3 is isolated from the earlier exercise folders. Its chat baseline is copied from Lab 5 Ex2 because Ex2 already contains the Firebase modular Auth flow, room history API, token verification, Mongoose message persistence, insert-only MongoDB Change Stream, and Pusher subscription cleanup. This avoids changing Ex0, Ex1, or Ex2 while integrating the Sprint 3 deliverable.

Lab 4 Ex3 provides a separate forum/channel example built around HTTP fetching and abortable effects; it does not provide Firebase Auth, Pusher, MongoDB messages, or WebMCP. It was reviewed as legacy context but is not imported into this realtime chat.

## Migration mapping

| Lab 5 requirement | Ex3 implementation |
|---|---|
| WebMCP read-only evidence/FPS lookup by player | `src/hooks/useEvidenceMcp.js` + `src/data/evidenceClips.js` |
| Read-only annotation and lifecycle teardown | `readOnlyHint: true`; `unregisterTool('searchEvidenceClips')` in effect cleanup |
| Progressive enhancement without WebMCP | `navigator.modelContext` feature detection; manual search and chat remain available |
| Confirm before agent-originated state mutation | `sendSupportMessage` awaits browser confirmation before invoking `apiRequest` |
| Ex2 chat integration | Local copy of the Firebase/Pusher/Mongoose architecture in this standalone folder |
| Leak-free realtime room lifecycle | `src/hooks/useRealtimeRoom.js` has one effect keyed to `roomId`, stable callback ref, and full unbind/unsubscribe/disconnect cleanup |
| Replace old UI packages | Ex3 uses CSS Modules and `lucide-react`; no styled-components or phosphor-react dependency is introduced |
| API and agent discoverability | `public/llms.txt` documents contracts, authentication, limits, and policy |

## Data and service boundary

The evidence panel currently searches an explicitly labeled sample dataset. It demonstrates the schema and WebMCP behavior but does not claim live FPS/handcam ingestion. Chat writes remain server-backed: the browser sends only message text, Express verifies the Firebase ID token, and the API supplies sender identity from the verified token. MongoDB Change Stream insert events publish the persisted message and stable `_id` through Pusher.

## Configuration still required

To run integrated services, supply Firebase web and Admin credentials, MongoDB Atlas or replica-set URI (Change Streams require replica-set support), and Pusher app credentials. No service credentials are committed. See the README and both `.env.example` files.
