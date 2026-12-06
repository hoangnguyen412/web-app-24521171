# HW1 — AI audit

## Source review and decisions
- Read supplied HW1 and Slide 30 images directly. Other homework images are scope context only.
- Conflict A: HW1 specifies PATCH `/api/v2/reels/:id/endorse`; Slide 30 specifies POST `/api/v2/reels/:id/signatures`. Future backend must alias both to one transaction service; frontend delivery has no pretend endorsement endpoint.
- Conflict B: badge caption says MARGINAL 55–59 and NOMINAL 59.4–60, while code explicitly uses >=59.4 and >=55. Use code boundaries (including 59.1 MARGINAL and >60 NOMINAL).
- Contract gap: `calcZoneDelta` is not defined in the slide. Demo choice: zone has a documented `baselineRecoilDeg`; delta = observed vertical recoil minus baseline, in degrees. It is a UI comparison, not an official regional fairness metric.
- Contract gap: insert then increment without a transaction can leave an orphan signature or counter inconsistency. Backend plan requires one MongoDB transaction plus compound unique index; not implemented or verified in this frontend scope.
- Handcam video and measured recoil/sync telemetry were not supplied. Use locally generated, reproducible 60fps synthetic test footage and explicitly labeled demo telemetry/player-stage associations. No fixture proves innocence, guilt or audio/video desync. Badge is the assignment's fps classification only.
- Grounding reviewed 2026-12-06: [Dan Tri reporting, September 23, 2026](https://dantri.com.vn/the-thao/phan-ung-cua-game-thu-himass-va-tanvuu-sau-khi-bi-khoa-tai-khoan-vinh-vien-20260923180745560.htm). This supports reported case timeline, not independent verification of accusations or footage. No official ban logs available in this workspace.
- Stack references reviewed: [Express 5 API](https://expressjs.com/en/5x/api.html), [Mongoose 8 guide](https://mongoosejs.com/docs/8.x/docs/guide.html).

## Actual failures and fixes
- Contract → Fail Test: first `npm test` failed in 3 suites because `reels.js`, `ReelVideo.jsx` and `RecoilTelemetryHud.jsx` did not exist. No test assertion was counted as passing in that run. Implemented against those acceptance tests afterward.
- Initial Vitest 3 install reported 3 dependency advisories. Inspected npm registry compatibility and upgraded to Vitest 5.1.2 on Node 24.22.0; npm install then reported zero advisories. No force-fix or unrelated project dependencies changed.
- JSDOM cannot implement real media playback. Unit tests mock play/pause; cleanup initially restored mocks before unmount, causing JSDOM pause warnings. Unmount now occurs before restoring spies. Actual playback is additionally tested in Chromium.
- Initial browser run: 4 passed, 2 failed. The request-count loading/error mock was not safe for StrictMode's aborted/restarted request. Replaced it with explicit response phases and a controllable loading gate. Loading/error/invalid/empty now pass without timing sleeps or changes that conceal product failures.
- Code review found a stale play-promise completion could pause a later valid playback request. Stale completions now leave the newer valid request alone; a regression test covers the sequence.
- Source-mode rendering now uses provenance for labels instead of calling all incoming data synthetic. `verified` is a provider assertion; the interface says SOURCE and asks readers to check provenance, never auto-certifies it. All committed fixtures are DEMO.
- Refactor: formatted JSX/JS/CSS with Prettier 3.7.4 for readable source. Kept local, small components; no routing/state library, fabricated API server, endorsement counter, third-party UI framework or external asset dependency.
- Final documentation staging first used HW1-relative filenames from the repository root; Git rejected the pathspec and staged nothing. Corrected to explicit `lab5/hw/hw1` paths before the final commit.

## Verification log — 2026-12-06
- Initial repository status: clean. No applicable AGENTS.md found in workspace ancestry or tracked tree.
- `npm test`: **23 passed**, 3 suites. Covers badge thresholds (including 59.399/59.4/55), zone updates, filtering, invalid/duplicate IDs and schema, abort on unmount, stale fetch response, HTTP retry, observer threshold, offscreen/hidden/manual pause, caught play rejection, cleanup, play races and manual fallback.
- `npm run test:browser`: **6 passed**, Chromium desktop 1440×900 + Pixel 7 emulation. Asserts real media ready/play/pause, snap height/type, combined filters, stable keyed media state, zone delta, empty/reset, loading/HTTP error/invalid payload/retry, keyboard and reduced motion. No browser pageerrors observed in render/filter flow.
- axe WCAG 2 A/AA, 2.1 AA and 2.2 AA: **0 violations** in the tested desktop/mobile reduced-motion interaction states. This is automated evidence, not a complete WCAG conformance claim.
- Viewed actual `test-results/desktop-initial.png` and `mobile-initial.png` via image tool. Both display the reels, controls, DEMO labels and HUD; no blank preview. Screenshots/traces are reproducible ignored artifacts.
- `npm run build`: **PASS**, 36 modules; main JS approximately 236.36 kB (74.03 kB gzip), CSS approximately 9.45 kB. Browser tests use Vite dev; production build compilation is separately checked.
- `ffprobe`: H.264 540×960, `r_frame_rate=60/1`, `avg_frame_rate=60/1`, duration 6.000000, 360 frames. FFmpeg 9.0.1 synthetic source; this confirms source encoding, not measured display fps.
- Root runtime `npm audit --omit=dev`: **0 vulnerabilities**; server target lock-only install audit: **0 vulnerabilities**. Backend dependencies are Express 5 / Mongoose 8, with no server behavior claimed.
- `git diff --check`: passed. All task changes are scoped to `lab5/hw/hw1`; commits are local and not pushed.

## Verification boundaries / remaining work
- Backend, real API integration, MongoDB replica-set transaction/unique-index concurrency, signatures, official case logs and measured handcam telemetry: **not implemented or verified**, outside this frontend delivery. Route conflicts and exact-once invariant remain documented for that work.
- Physical devices, other browser engines, screen readers and comprehensive WCAG audit: **not verified**. Browser emulation does not establish sustained 60fps on real hardware.
- The case summary cites secondary reporting for the September 23 timeline only; no fixture or HUD metric is presented as evidence of the actual case.
