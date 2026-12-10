# Lab 5 HW3 rules

Scope: only `lab5/hw/hw3`. Requirements: supplied HW3 slide, Code Contract Slide 32, and user's expanded brief. Work through Contract → Fail Test → Implement → Refactor. React JSX, Firebase modular Google sign-in, Express 5, Firebase Admin, MongoDB/Mongoose, scoped Change Streams, Pusher, CSS container queries.

Two fixed rooms only: `community-appeal` and `hen-ho-nhung-khong-yeu`. Validate room IDs by allowlist. REST reads/writes and Pusher private-channel authorization require a verified Firebase ID token. Sender identity comes solely from `req.user`; never from JSON. Messages are persistent and keyed by `_id`; switching rooms must discard stale responses and subscriptions. One long-lived Pusher client per authenticated browser session; one Change Stream process per server, filtered to allowed room IDs. No per-message watcher creation.

No committed secrets. Use environment variables, CORS allowlist, `.env.example`, and ignored service-account files. No production auth bypass. Demo/mocks are test-only and explicitly labeled. No invented case facts, deployment URL, Lighthouse score, Firebase/Pusher/MongoDB live result. Aim at WCAG 2.2 AA: semantic controls, 44×44 targets, keyboard/focus, readable bubble contrast, drawer `aria-expanded`; verify Lighthouse separately.

Keep code small, tests meaningful, commits scoped by work unit, and update WBS/audits with actual evidence. Deployment target: Vercel frontend, Render backend, Atlas, Firebase, Pusher; deploy only when configured access exists.
