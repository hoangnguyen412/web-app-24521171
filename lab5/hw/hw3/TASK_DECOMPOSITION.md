# HW3 WBS

Status: TODO / DONE / NOT VERIFIED. Completion requires evidence, not code presence alone.

| ID | Task/subtasks | Dependencies | Acceptance | Status |
| --- | --- | --- | --- | --- |
| 1 | Setup: inspect reuse; isolated packages; env/ignore | none | Independent install/build | DONE — isolated install and build passed |
| 2 | Contract/docs: slides, rules, WBS, audit, failure audit | 1 | All requirements and boundaries mapped | DONE |
| 3 | Auth: modular Firebase login/logout; Admin Bearer guard | 2 | 401 missing/invalid, verified identity only | DONE code/test guard; live Google OAuth NOT VERIFIED |
| 4 | DB/API: Message model; validated allowlisted room GET/POST | 3 | Isolation and persistence; unauthorized no writes | DONE — replica-set integration test, 20 writes |
| 5 | Realtime: scoped Change Stream; Pusher private auth | 4 | Single watcher, right channel, cleanup | DONE code and fake-publisher integration; live Pusher NOT VERIFIED |
| 6 | Frontend realtime: stable client hook; dedupe and room cleanup | 3,5 | No stale/duplicate messages; one socket/client | DONE mock unit tests; live one-WebSocket check NOT VERIFIED |
| 7 | UI/a11y: chat, drawer, container query, focus | 6 | Two rooms, states, 44px, aria-expanded, keyboard | DONE implementation; authenticated-browser WCAG NOT VERIFIED |
| 8 | Verification: unit, integration, browser, lint/build, Lighthouse | 7 | Results recorded; no mock/live confusion | DONE available checks; live two-session/Lighthouse chat NOT VERIFIED |
| 9 | Deploy: configs, guide, external deployment | 8 | Build/start/config; URL only after live check | Config DONE; deployment NOT VERIFIED — credentials/access unavailable |
| 10 | Delivery: README, code contract, audit, scoped commits | 8,9 | Repro steps and blockers documented | DONE |

Overall: NOT VERIFIED until live Firebase + Pusher + deployed two-session chat and authenticated chat Lighthouse meet acceptance. Code and local checks complete within available environment.
