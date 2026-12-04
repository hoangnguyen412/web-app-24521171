# Work Breakdown — Lab 5 Exercise 2.1 + 2.2

| Work | Current status | Observed evidence |
|---|---|---|
| Requirements and migration review | DONE | Rules and `LAB4_MIGRATION_ANALYSIS.md` list image contracts and actual Lab 4 gaps. |
| Standalone frontend/backend structure | SOURCE COMPLETE | React/Vite and Express 5 manifests, proxy, environment examples and README are present. Dependency installation is blocked in this environment by npm cache `EACCES`/registry timeout; no successful Ex2 install/build claim. |
| Firebase modular sign-in | SOURCE COMPLETE / LIVE NOT VERIFIED | Web SDK v11 modular initialization, Google sign-in, auth-state subscription and sign-out implemented. Needs Firebase web config and Google provider enabled. |
| Pusher room hook | SOURCE + TEST ADDED / NOT RUN | `useRealtimeRoom.js` connection effect depends only on `roomId`, stores callback in ref, and cleans event bindings, channel subscription and client. Test covers callback update, room switch and unmount. |
| Chat history and messages | SOURCE COMPLETE / LIVE NOT VERIFIED | Authenticated GET/POST; UI renders stable `_id`, room history, send/receive, and deduplicates POST/Change Stream delivery. |
| Message schema and token security | SOURCE + TEST ADDED / NOT RUN | Mongoose timestamps; Firebase Admin bearer verification; server derives UID/name/role. Route test covers missing/bad token and forged identity. |
| MongoDB Change Stream → Pusher | SOURCE + TEST ADDED / NOT RUN | Insert-only watcher broadcasts room event with `_id`; injectable stub test added. Requires replica set/Atlas and Pusher credentials. |
| Tests, lint, build | NOT RUN | Package installation did not complete. Retry after `npm.cmd install` at root and `npm.cmd install --prefix server` in a network-enabled shell. |
| Real service integration | NOT VERIFIED | No Firebase, Pusher, or MongoDB credentials/instance supplied. |
| Stress testing / Git commit | SKIPPED | Explicitly not requested. |

The implementation source is written. A real end-to-end run needs root `.env.local`, `server/.env`, and a Mongo deployment with Change Streams; README lists every variable and startup step.

