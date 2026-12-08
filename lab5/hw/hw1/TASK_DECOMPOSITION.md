# HW1 — WBS

Status: TODO / IN PROGRESS / DONE / DEFERRED / NOT VERIFIED. Dependencies reference WBS IDs.

| ID | Task and subtasks | Dependencies | Acceptance criteria | Status |
| --- | --- | --- | --- | --- |
| 1 | Contract: 1.1 read HW1 and Slide 30; 1.2 record conflicts; 1.3 write rules/WBS/audit | none | All frontend and backend contract requirements traced; scope explicit | DONE |
| 2 | Setup: 2.1 React JSX/Vite; 2.2 test tools; 2.3 ignore build/secrets | 1 | Isolated install, scripts and lockfile; scoped setup commit | DONE |
| 3 | Fail tests: 3.1 badge/variance; 3.2 filtering; 3.3 fetching; 3.4 playback | 1,2 | Tests run red against missing implementation; record actual failures | DONE — 3 missing-module suite failures recorded |
| 4 | Feed: 4.1 fixture/provenance; 4.2 100dvh snap; 4.3 responsive shell/marquee | 3 | Visible demo provenance, stable IDs, reproducible 60fps source | DONE — local 60/1 fps MP4; browser screenshots viewed |
| 5 | Playback: 5.1 observer; 5.2 rejection/manual controls; 5.3 cleanup/visibility | 4 | Visible video plays; offscreen/hidden pause; rejection recoverable | DONE — unit and real Chromium playback checks |
| 6 | HUD: 6.1 exact props/useMemo; 6.2 calcZoneDelta; 6.3 boundary badges | 3,4 | All three metrics and regional variance; exact threshold tests pass | DONE |
| 7 | Filtering/data: 7.1 derived AND filters; 7.2 AbortController; 7.3 errors/retry | 3,4 | No effect-mirrored filtered state; empty and stale request behavior tested | DONE |
| 8 | Accessibility: 8.1 semantic state; 8.2 focus/targets; 8.3 reduced motion | 5,6,7 | Keyboard controls, aria-pressed, accessible labels; automated audit | DONE — keyboard + axe 0 violations; full WCAG certification NOT VERIFIED |
| 9 | Verify/refactor: 9.1 tests; 9.2 production build; 9.3 desktop/mobile browser; 9.4 docs/commits | 8 | Actual evidence recorded; README run/API contracts; clean scoped commits | DONE — 23 unit tests + 6 browser tests, build PASS |
| 10 | Backend: 10.1 Express 5 route aliases; 10.2 Mongoose 8 index/transaction; 10.3 concurrency tests | 1 | Both contract routes; E11000 409; exact-once persisted counter | DONE — replica-set integration tests |
| 11 | Integration: 11.1 seed labeled demo records; 11.2 GET/proxy; 11.3 POST UI; 11.4 persistence refresh | 10 | Browser reads MongoDB and counters persist on refresh | DONE — fullstack browser test |
| 12 | Delivery: 12.1 environment examples; 12.2 run guide; 12.3 repeat all tests/build; 12.4 scope and audit | 10,11 | Reproducible local run, verified evidence and remaining limits | DONE |

Real handcam telemetry and production deployment remain NOT VERIFIED. Local integration tests use an ephemeral MongoDB replica set; a user-provided persistent MongoDB URI is needed for a lasting manual demo.
