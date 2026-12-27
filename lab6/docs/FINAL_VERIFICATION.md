# Lab 6 final verification

## Repository tree

| Lab | ex/ | hw/ |
| --- | --- | --- |
| 1 | One static exercise at ex/index.html | hw1–hw3 |
| 2 | core, ex1–ex3 | hw1–hw3 |
| 3 | ex1–ex3 | hw1–hw3 |
| 4 | ex1–ex3 | hw1–hw4 |
| 5 | ex0–ex3 | hw1–hw3 |
| 6 | ex0–ex3 | hw1–hw6 |

All labs already group exercises and homework. Lab 1's single static entry stays at its existing path. Lab 2 HW1 and HW2 load the checked-in dist JavaScript from their static HTML, so those outputs are part of their runnable entry points. Lab 6 tracks no node_modules, dist, test-results or playwright-report directories. Its report evidence is intentional. The repository-level ignore rules cover dependency installs, test output and private .env files.

The slide's continuity matrix describes the progression from React foundations, app state and routing through Express/Mongoose, real-time data and modern CI. The Lab 6 project layout applies those layers where needed. HW1 and HW4 have apps/web and apps/api, HW2 and HW5 have apps/web and packages/mcp-audit-server, HW3 and HW6 have apps/web, and all six have tests/e2e. The workflows remain at .github/workflows. No older source folders needed relocation.

## Local verification

The final pass uses Node.js 24.22.0 and local Chrome. Lighthouse values for HW1–HW5 are the recorded local measurements from their assignment runs. HW6 was measured during the final pass.

| Project | Scope | Vitest | Playwright | Lighthouse Accessibility desktop / mobile |
| --- | --- | ---: | ---: | ---: |
| HW1 | Evidence feed, signed upload and Pusher deltas | 10 passed | 3 passed | 100 / 100 |
| HW2 | Typed MCP tools, bounded agent and reviewed patches | 6 passed | 3 passed | 100 / 100 |
| HW3 | Losing streak, standings and Sentry setup | 16 passed | 4 passed | 100 / 100 |
| HW4 | Cloudinary signing contract and Evidence Post Card | 14 passed, 1 live skip | 3 passed | 100 / 100 |
| HW5 | MCP v2 contracts and before/after audit | 7 passed | 3 passed | 100 / 100 |
| HW6 | Tracker, CI and telemetry contract | 18 passed | 6 passed | 100 / 100 |

Typecheck, ESLint and production build passed across HW1–HW6. HW4's local MongoDB 8.2.6 integration ran; the live Cloudinary test stayed skipped without test-account credentials. Exercise verification passed with 7 Vitest tests, 13 Node tests and 3 Playwright scenarios.

The final HW6 Playwright run measured LCP 236 ms, INP 24 ms and CLS 0 during the 64-entry duplicate/out-of-order demo burst. These are local Chromium measurements without production traffic. Each metric met the lab target on that run. The lab harness measures browser entries and sends no Sentry events.

## Rubric coverage

| Rubric group | Verified | Not Verified | Deferred Deployment |
| --- | --- | --- | --- |
| Media Social Architecture & Type Safety (25) | React 19 createRoot, strict TypeScript, runtime Zod, Pusher deduplication and teardown using test doubles, keyboard tests and automated accessibility | Complete WCAG 2.2 AA manual/assistive-technology review | Live Pusher interoperability |
| Signed Media Upload & Backend Security (25) | Signed direct upload contract, Express async errors, Mongoose timestamps and descending compound indexes, Firebase bearer boundary via HTTP fixtures, HW4 persistence on real loopback MongoDB, Ex1 synchronous Multer filter and magic-byte checks in its avatar path | Cloudinary provider expiry rejection and cross-service integration | Firebase, hosted MongoDB, S3/Cloudinary and Pusher setup with test accounts |
| Custom AI Agent (25) | HW2/HW5 MCP v2 tools, 15-step cap, explicit approval at the write boundary, local Playwright MCP, STDIO, root AGENTS.md | Live Gemini provider call | Credentials and hosted-service configuration if needed |
| Career Readiness, CI/CD & Audit (25) | Workflow YAML/working directories and all equivalent local gates, Sentry SDK configuration, lab Core Web Vitals, Lighthouse, combined Word report and repository AI failure audit | A GitHub-hosted run, production RUM delivery and production traffic behavior | Deployment URLs, configured DSN and remote verification |

No numerical grade is asserted. The 20-step cap in Ex2 is its Exercise contract. The Homework cap is 15 in HW2 and HW5.

## Penalty review

A redacted, heuristic scan inspected 585 current and historical text snapshots for Lab 6 and its repository workflows. It found zero tracked real .env paths and zero matches for the tested high-specificity secret patterns, dead Heroku URLs or deprecated GridFS imports. The scan reports locations only and emits no credential values. This is checked scope and pattern coverage. The synthetic credential literals in the QA fixtures are test data.

The final review found the Ex1 avatar handler checked magic bytes after multipart parsing but lacked a synchronous Multer MIME filter. Commit a53a3fc reused the existing MIME allowlist before buffering. The size limit and post-parse content check remain in place. The shared Exercise gate was rerun after this change.

The mutating Homework tool path was checked in source and tests. Ordinary MCP/agent calls cannot apply patches. The operator review path requires an explicit decision and a fresh proposal tied to the allowed file. Rejection, replay/stale content and workspace-boundary checks run locally.

[Repository AI failure audit](../../AI_FAILURE_AUDIT.md) · [Final Word report](report/report.docx)
