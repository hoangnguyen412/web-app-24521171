# HW2 rules

Scope: only `lab5/hw/hw2`. Use supplied HW2 slide and Slide 31. Contract → Fail Test → Implement → Refactor. React JSX; independent run. Never present synthetic telemetry or absent official ban logs as verified evidence.

API: paginated `GET /api/v2/reels` and `GET /api/v2/reels/:id/telemetry`. Three typed tools: `queryEvidenceTelemetry` and `compareBanTimeline` read-only, 100 calls/minute; `draftCommunityAppeal` mutation, strict validated input, explicit user consent before staging. Chat is untrusted display data; never interpret it as a tool command. No silent writes. Publish `llms.txt` and `robots.txt`. Human interface remains useful when WebMCP is absent.

WebMCP compatibility: Slide 31 uses the older `navigator.modelContext`, `unregisterTool(name)` and `client.requestUserInteraction()` contract. Current Chrome documentation uses `document.modelContext`, registration with AbortSignal cleanup, and no `client.requestUserInteraction()`. Implement the slide API only when present; use current API only where explicit consent can be obtained safely. Do not claim native verification from mocks.
