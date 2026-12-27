# Lab 6 HW6 | Man Dan FC

Man Dan FC is a React 19 and strict TypeScript sports dashboard. It shows the current losing streak, league position, signed points delta, match history, recent form and illustrative supporter stories.

## Run locally

Use Node.js 24. From lab6/hw/hw6:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5186. The built preview runs on port 4186 with npm run build and npm run preview.

## Data and calculations

- The fictional baseline table and fixtures live in apps/web/public/data/season.json. Club names, results and supporter quotes illustrate the UI. No sports provider is configured.
- The browser loads the same-origin JSON feed and polls every eight seconds after the previous request finishes. Zod checks the payload. An update is merged by ID and replaces a record only if its revision increases. A record omitted from a later feed remains in the session. Publish a higher revision to correct a fixture. Cached matches whose opponents leave the incoming roster are dropped. A reload starts a new session.
- Losing streak counts final defeats newest first and stops at a win or draw. Live, scheduled and postponed fixtures are ignored. Tied timestamps are resolved by ID.
- Baseline points and goal difference represent the table before these fixtures. Final fixtures add 3 points for a win, 1 for a draw, and 0 for a defeat. Both clubs receive the corresponding points and goal difference. Rank by points, then goal difference, then ID to break remaining demo ties.
- Points delta equals Man Dan FC points minus points of the team ranked second from the bottom. The indicator uses rank independently of points, so tied points can still give different ranks. The indicator reports relative league position.
- Simulate matchday update injects a batch of 64 repeated and out-of-order records representing one 2–0 demo win. It updates the UI immediately. The pre-match three-game streak resets to zero and the position moves from seventh to sixth.

## Architecture and Sentry

apps/web/src/lib contains validation, feed, streak, standings and observability. The hook owns request/update state. React presents derived values without coupling calculations to DOM state.

Set VITE_SENTRY_DSN in apps/web/.env.local to enable Sentry. VITE_SENTRY_TRACES_SAMPLE_RATE optionally overrides the default development rate of 1.0 or production rate of 0.2. BrowserTracing tracks LCP and INP in milliseconds and CLS as unitless. The targets are LCP < 2500 ms, INP < 200 ms and CLS < 0.1. React's error boundary and the browser SDK handle runtime exceptions when enabled. The propagation allowlist matches only the actual same-origin JSON feed. Missing or malformed DSN disables setup. [Sentry React guide](https://docs.sentry.io/platforms/javascript/guides/react/) · [Sentry Web Vitals](https://docs.sentry.io/product/dashboards/sentry-dashboards/frontend/web-vitals/)

## Quality gates

Run npm run typecheck, npm run lint, npm test, and npm run build. Install Chromium with npx playwright install chromium and run npm run test:e2e. CHROMIUM_PATH can select an installed local browser. Set HW6_CAPTURE to an absolute path to save evidence during E2E.

The repository-root ci.yml runs an independent six-homework matrix on push and pull requests. Node.js 24 is the verified workspace runtime. Vite 8 requires at least Node.js 20.19 or 22.12 on those release lines. The local E2E suite exercises automatic polling, duplicate and old input, wins, draws, postponed matches, loading/error/empty states and keyboard access. [Vite 8 Node support](https://vite.dev/blog/announcing-vite8.html)

Playwright measures local LCP, INP and CLS with the Chrome web-vitals library in the page that receives the 64-entry demo burst. That diagnostic is test-only. Sentry uses its BrowserTracing integration for production RUM. The two instrumentations do not send duplicate metrics. The final measurements and deployment limits are recorded in [Lab 6 verification](../../docs/FINAL_VERIFICATION.md). [web-vitals API](https://github.com/GoogleChrome/web-vitals)

[Combined report](../../docs/report/report.docx) · [HW6 screenshots](../../docs/report/hw6/)

The final pass also verifies subpath deployment, confines trace propagation to the actual relative feed URL and measures the live demo separately from local tests. See [final evidence](../../docs/FINAL_VERIFICATION.md) for current counts, public URLs, measurements and Sentry ingestion limits.
