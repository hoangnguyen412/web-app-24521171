# Exercise 3 WBS

| ID | Work item | Status | Evidence / notes |
|---|---|---|---|
| 1 | Create isolated Exercise 3 project, rules, migration analysis, WBS, README | Done | Standalone `lab5/ex/ex3`; Ex2 source copied as a starting point, no prior exercise source edited |
| 2 | Ex3.1 read-only WebMCP evidence search | Implemented | `src/hooks/useEvidenceMcp.js` registers `searchEvidenceClips`, uses `readOnlyHint: true`, queries sample clips with FPS fields, and unregisters on unmount |
| 3 | Graceful unsupported-WebMCP behavior | Implemented | Feature detection and UI notice; manual evidence browsing and chat do not depend on WebMCP |
| 4 | Ex3.2 human confirmation for agent message writes | Implemented | `sendSupportMessage` awaits `requestUserInteraction`; false/missing approval throws before API request |
| 5 | `public/llms.txt` API and agent policy | Implemented | Includes endpoints, schemas, bearer auth, 30/minute send limit, content cap, consent and security rules |
| 6 | Sprint 3 authenticated real-time integration | Integrated in source | Reused independent copies of Firebase/Auth, Express/Mongoose/Pusher, and Change Stream flow from Ex2; room hook lifecycle keyed by room ID |
| 7 | Accessibility and responsive evidence/chat UI | Implemented in source | `aria-live="polite"`, labels, keyboard form behavior, focus outlines, responsive CSS Modules evidence panel |
| 8 | Dependencies and configuration examples | Implemented in manifests/docs | `lucide-react` added; root and server `.env.example` copied and documented |
| 9 | Install, lint, test, build, real browser/WebMCP, Firebase/Mongo/Pusher verification | Not run | This delivery focused on implementation; no live service credentials were supplied. Run commands in README after configuring environment |

The evidence clips are a bundled demonstration dataset, not a live telemetry feed. Connecting it to a real evidence source requires a source API and authorized data credentials.
