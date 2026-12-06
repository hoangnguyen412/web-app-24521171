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

## Verification log
- Initial repository status: clean. No applicable AGENTS.md found in workspace ancestry or tracked tree.
- Tests/build/browser checks: pending. Results will be replaced with observed outcomes, never inferred from HTTP 200.
