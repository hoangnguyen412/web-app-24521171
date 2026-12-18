# Exercise 3

Exercise 3.1 adds repository and Lab 6 agent instructions, shared verification commands, and a GitHub Actions workflow for the existing Ex0–Ex2 applications. Exercise 3.2 is the evidence-based skills analysis in the [Lab 6 report](../docs/report/report.md#exercise-32--job-winning-web-developer-skills-in-2026).

## Run the gates locally

Use Node.js 24. From `lab6`:

```sh
npm ci
npm --prefix ex0 ci
npm --prefix ex1 ci
npm --prefix ex2 ci
npx playwright install chromium
npm run verify
```

Use `npm.cmd` and `npx.cmd` on Windows if PowerShell blocks the npm script wrappers. The E2E runner starts fresh loopback demo servers on ports 5173, 5174 and 4200, so stop other instances first. Provide `CHROMIUM_PATH` only when using a specific installed Chrome or Chromium binary.

| Gate | Command | Coverage |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | Strict no-emit checks for the Ex0 and Ex1 TypeScript projects |
| ESLint | `npm run lint` | All Lab 6 code, including Ex2 JavaScript and React hook rules in the feed apps |
| Vitest | `npm test` | Regression cases for feed payloads, duplicate deltas, upload validation and patch review |
| Existing suites | `npm run test:legacy` | The Ex0–Ex2 Node tests, including signing, MCP transports and approved writes |
| Playwright | `npm run test:e2e` | Chromium journeys for the two feeds and the QA dashboard |

Playwright uses demo fixtures for authentication, publishing, upload, and patch review. Ex2 starts the local Playwright and Chrome DevTools MCP servers during the dashboard test. Set `LAB6_SCREENSHOTS` to an output directory before running the suite to capture the tested views.

The [GitHub Actions workflow](../../.github/workflows/lab6-verification.yml) runs on pushes and pull requests that touch Lab 6, the root agent instructions, or the workflow. The committed [local verification log](../docs/report/ex3/local-verification.txt) records the Windows run. Hosted GitHub Actions execution remains pending.
