# Lab 6 HW3 | Man Dan FC

Man Dan FC is a React 19 and strict TypeScript sports dashboard. It shows the current losing streak, league position, signed points delta, match history, recent form and illustrative supporter stories.

## Run locally

Use Node.js 24. From lab6/hw/hw3:

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5183. The built preview runs on port 4183 with npm run build and npm run preview.

## Data and calculations

- The fictional baseline table and fixtures live in apps/web/public/data/season.json. Club names, results and supporter quotes illustrate the UI. No sports provider is configured.
- The browser loads the same-origin JSON feed and polls every eight seconds after the previous request finishes. Zod checks the payload. An update is merged by ID and replaces a record only if its revision increases. A record omitted from a later feed remains in the session. Publish a higher revision to correct a fixture. A reload starts a new session.
- Losing streak counts final defeats newest first and stops at a win or draw. Live, scheduled and postponed fixtures are ignored. Tied timestamps are resolved by ID.
- Baseline points and goal difference represent the table before these fixtures. Final fixtures add 3 points for a win, 1 for a draw, and 0 for a defeat. Both clubs receive the corresponding points and goal difference. Rank by points, then goal difference, then ID to break remaining demo ties.
- Points delta equals Man Dan FC points minus points of the team ranked second from the bottom. The indicator uses rank independently of points, so tied points can still give different ranks. The indicator reports relative league position.
- Simulate matchday update injects a batch of 64 repeated and out-of-order records representing one 2–0 demo win. It updates the UI immediately. The pre-match three-game streak resets to zero and the position moves from seventh to sixth.

## Architecture and Sentry

apps/web/src/lib contains validation, feed, streak, standings and observability. The hook owns request/update state. React presents derived values without coupling calculations to DOM state.

Set VITE_SENTRY_DSN in apps/web/.env.local to enable Sentry. BrowserTracing tracks LCP and INP in milliseconds and CLS as unitless. The targets are LCP < 2500 ms, INP < 200 ms and CLS < 0.1. React's error boundary and the browser SDK handle runtime exceptions when enabled. The propagation allowlist matches only the actual same-origin JSON feed. Missing or malformed DSN disables setup. [Sentry React guide](https://docs.sentry.io/platforms/javascript/guides/react/) · [Sentry Web Vitals](https://docs.sentry.io/product/dashboards/sentry-dashboards/frontend/web-vitals/)

## Quality gates

Run npm run typecheck, npm run lint, npm test, and npm run build. Install Chromium with npx playwright install chromium and run npm run test:e2e. CHROMIUM_PATH can select an installed local browser. Set HW3_CAPTURE to an absolute path to save evidence during E2E.

The repository-root ci.yml runs all gates for HW3 on matching pushes and pull requests. Local verification exercises the polling update, the matchday burst with disabled Sentry, recovery from feed errors, keyboard Stories, mobile width and axe checks. Lighthouse Accessibility measured 100/100 on desktop and mobile for the local overview. Lab LCP was about 1.82 s on both profiles and CLS was 0. INP requires interaction measurements and was not measured by this navigation run. Hosted CI, live sports and Sentry ingestion are outside these local results. A full WCAG review also requires manual checks.

[Combined report](../../docs/report/report.docx) · [HW3 screenshots](../../docs/report/hw3/)

The final pass also verifies subpath deployment, confines trace propagation to the actual relative feed URL and measures the live demo separately from local tests. See [final evidence](../../docs/FINAL_VERIFICATION.md) for current counts, public URLs, measurements and Sentry ingestion limits.
