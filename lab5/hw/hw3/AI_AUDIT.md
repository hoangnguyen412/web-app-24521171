# HW3 implementation audit

The supplied HW3 slide and Slide 32 require exactly two rooms, scoped Change Streams, Firebase token guard, Pusher, 600px container drawer and WCAG checks. The prompt adds private subscription auth, deployment preparation, testing and failure audit. Reuse from `lab5/ex/ex3` was inspected; its public channels and per-room Pusher connection need correction for HW3. No official case data or external credentials are assumed.

Slide 32's CSS example uses `@container chatWorkspace (max-width: 600px)` and `aria-expanded`; implement both. MongoDB must be a replica set for Change Streams. Firebase Admin credentials and Pusher private keys must be configured before live verification. Status/results will be appended from actual runs.

Slide 32 writes `admin.auth().verifyIdToken(token)` in namespace style. This implementation uses the Firebase Admin modular equivalent `getAuth(app).verifyIdToken(token)` while preserving Bearer parsing, 401 behavior and `req.user` assignment.

## Verification — 2026-12-10

- Reused only inspected source from `lab5/ex/ex3` into isolated HW3. Changed room allowlist, private Pusher authorization, scoped Change Stream, one client across room switches, and container drawer. HW1/HW2 were not edited.
- Backend `npm.cmd test`: 4 passed, 0 failed. Three HTTP/unit tests cover missing/invalid token, verified identity and scoped routing. One integration test uses a real downloaded MongoDB 8.3.16 one-node replica set: 20 messages stored (10 per room), 20 insert events emitted to the matching private room, 401 without token, 403 unknown private channel and 200 valid authorization with a fake Pusher signer. This does not establish live Pusher or Firebase connectivity.
- Frontend `npm.cmd test`: 3 passed, 0 failed. Mocks verify one Pusher client across room changes, unsubscribe/disconnect, room switching, drawer state and `_id` deduplication.
- Playwright Chromium desktop + Pixel 7 emulation: 4 passed, 0 failed. Verified protected unconfigured login, no leaked chat UI, 600px container query, and axe WCAG 2/2.1/2.2 A/AA zero violations on the **login page**. Authenticated chat browser checks remain NOT VERIFIED.
- Lighthouse v13.0.3 accessibility on `http://127.0.0.1:5184/` unauthenticated login: **100/100**. This score is for the login page only; authenticated chat Lighthouse ≥95 is NOT VERIFIED.
- `npm.cmd run lint`: exit 0, **0 errors and 0 warnings** after moving shared hook/chat helpers to small modules. `npm.cmd run build`: PASS, 37 modules. `npm audit --omit=dev`: 0 vulnerabilities for frontend and backend after updating Firebase 13, Firebase Admin 14, Mongoose 9 and MongoDB Memory Server 12. The stack still satisfies Firebase v10+ and Mongoose requirement.
- No local `mongod`/Docker executable or Firebase/Pusher/Atlas/Vercel/Render credentials found. External Google login, private subscriptions, two live browser sessions, 20-message/one-WebSocket live assertion and deployment URL remain NOT VERIFIED. `render.yaml` and `vercel.json` are prepared but not deployed.
- Change Stream watcher is one per Node process. Multi-instance production would need a single broadcaster/leader to prevent duplicated events; the provided Render deployment assumes one backend instance. No such scaling behavior is claimed as verified.
- Fresh `npm.cmd ci` passed for frontend and server (server `.npmrc` skips install scripts), then frontend 3/3 tests, backend 4/4 tests, lint with 0 warnings, and build all passed again. No relevant external-service environment variable names were present; no live deployment attempted. Git changes remain scoped to HW3.
