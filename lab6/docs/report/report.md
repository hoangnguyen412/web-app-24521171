# Lab 6 report

Desktop screenshots use a 1920 × 1080 viewport. The mobile screenshot uses 390 × 844. Playwright drove the applications in Chromium, checked viewport overflow and decoded all visible images.

| Exercise | Local verification | External dependencies |
| --- | --- | --- |
| 0.1–0.2 | 2 tests, TypeScript check, Vite build, browser fixture | Firebase Email/Password, MongoDB, Pusher |
| 1.1–1.2 | 5 tests, TypeScript check, Vite build, browser fixture, offline S3 signing checks | Firebase, MongoDB, AWS S3, Pusher |
| 2.1–2.2 | 6 tests, syntax check, stdio and HTTP MCP, Chromium MCP tools and dashboard review | Gemini API key for the live agent |

Exercises 0 and 1 use separate local fixtures for these captures. Upload durations and outcomes in those screenshots are fixture behavior. The authenticated APIs and cross-origin S3 upload require a configured environment for end-to-end verification.

Exercise 2 inspected the Exercise 1 demo over loopback. Playwright MCP provided the accessibility snapshot. Chrome DevTools MCP provided navigation and keyboard interaction traces, network details, timings, byte counts, response headers and console output. The captured local run measured navigation LCP at 281 ms and keyboard interaction INP at 38 ms. The browser reported no console errors in that run. These are local lab observations. The demo uses same-origin resources, so this run provides no evidence for live S3 CORS. The demo proposal is a review example. The [browser evidence](ex2/browser-evidence.json) records the tool output from the screenshot run.

Ex1 uses Multer 2.5.0. The slide's body states a 2.3.0 minimum, and the slide title names 2.5. The installed version also incorporates the later security fix. [Express security release](https://expressjs.com/ja/blog/2026-10-31-security-releases/)

Ex2 uses the split MCP v2 server and client packages with Zod v4. The AI SDK stop condition is `isStepCount(20)`. [MCP tool registration](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/servers/tools.md) · [ToolLoopAgent](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent)

To reproduce captures, start Ex0 on port 5173 and Ex1 on port 5174 in Vite demo mode with host 127.0.0.1. Start the Ex2 demo on port 4200. From the repository root run `node lab6/capture.mjs`. If needed, set CHROMIUM_PATH to the full Chromium executable path for both the capture and Ex2 dashboard processes.

## Exercise 0

![The Fieldnotes community feed in desktop demo mode.](ex0/main.png)

*The Fieldnotes community feed in desktop demo mode.*

![Native login dialog with labeled email and password controls.](ex0/login.png)

*Native login dialog with labeled email and password controls.*

![Registration dialog with a display name field.](ex0/register.png)

*Registration dialog with a display name field.*

![Zod validation messages for invalid credentials.](ex0/validation.png)

*Zod validation messages for invalid credentials.*

![The new post composer with a local photo preview.](ex0/compose.png)

*The new post composer with a local photo preview.*

![The newly published demo post appears at the top of the feed.](ex0/updated-feed.png)

*The newly published demo post appears at the top of the feed.*

![Responsive feed at a 390 × 844 viewport.](ex0/mobile.png)

*Responsive feed at a 390 × 844 viewport.*

## Exercise 1

![The selected post image is previewed before upload.](ex1/media-preview.png)

*The selected post image is previewed before upload.*

![The demo fixture displays upload progress while the form is disabled.](ex1/uploading.png)

*The demo fixture displays upload progress while the form is disabled.*

![The new demo post is visible in the feed after upload.](ex1/posted.png)

*The new demo post is visible in the feed after upload.*

![The local avatar fixture is rendered beside the account name.](ex1/avatar.png)

*The local avatar fixture is rendered beside the account name.*

![The browser shows feedback for an image exceeding 5 MB.](ex1/oversized.png)

*The browser shows feedback for an image exceeding 5 MB.*

![The browser shows feedback for an unsupported file format.](ex1/invalid-format.png)

*The browser shows feedback for an unsupported file format.*

## Exercise 2

![The dashboard MCP client lists the three registered workspace tools.](ex2/tools.png)

*The dashboard MCP client lists the three registered workspace tools.*

![Structured output from the inspect_component tool.](ex2/tool-output.png)

*Structured output from the inspect_component tool.*

![The completed local QA run with browser evidence and a sample review.](ex2/dashboard.png)

*The completed local QA run with browser evidence and a sample review.*

![Playwright MCP returns the Exercise 1 accessibility tree.](ex2/accessibility.png)

*Playwright MCP returns the Exercise 1 accessibility tree.*

![Chrome DevTools MCP returns local performance trace findings.](ex2/performance.png)

*Chrome DevTools MCP returns local performance trace findings.*

![The dashboard displays the exact proposed replacement before review.](ex2/proposal.png)

*The dashboard displays the exact proposed replacement before review.*

![Human rejection consumes the pending proposal.](ex2/rejection.png)

*Human rejection consumes the pending proposal.*

![Human approval is recorded in demo mode without editing the exercise source.](ex2/approval.png)

*Human approval is recorded in demo mode without editing the exercise source.*

## Exercise 3.1 — AGENTS.md and Verification CI Gates

The [repository instructions](../../../AGENTS.md) cover environment setup, coding conventions, scope, secrets, and review expectations. The [Lab 6 instructions](../../AGENTS.md) add local commands and preserve the feed authentication, MCP transport, and approval boundaries. The Linux Foundation reported more than 60,000 open-source projects and agent frameworks adopting AGENTS.md at the AAIF launch. The source describes open-source adoption and does not establish the slide's production-only characterization. [AAIF launch announcement](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation)

DORA's 2026 analysis of enterprise developers describes creation time shifting to verification and an association between AI adoption, delivery throughput, and instability. The study supports investing in review and feedback, while the size of the effect depends on the organization and workload. Lab 6 uses small commits, testable contracts, and the same gate commands locally and in CI. [DORA analysis of AI tradeoffs](https://dora.dev/insights/balancing-ai-tensions/)

| Check | Local result | Scope |
| --- | --- | --- |
| TypeScript | Passed | Strict `tsc --noEmit` in Ex0 and Ex1 |
| ESLint | Passed, zero warnings | Lab 6 TS, JSX, JS, tests, and tooling |
| Vitest | 7 passed | Invalid credentials, replayed feed deltas, malformed uploads, source protection and step bound |
| Existing Node suites | 13 passed | Includes S3 signing, MCP stdio/HTTP and explicit approved edits |
| Playwright | 3 passed | Registration and posting, media and avatar, MCP inspection and patch rejection |
| GitHub Actions | Hosted execution pending | Workflow checked in with path filters for push and pull request |

The Ex2 dashboard is JavaScript and is verified by ESLint, tests, and the browser workflow. The E2E tests use credential-free demo modes for business actions and run the local browser MCP integrations in Ex2. External Firebase, MongoDB, Pusher, S3, and Gemini flows remain outside this local run. See the [full local output](ex3/local-verification.txt) and the [workflow source](../../../.github/workflows/lab6-verification.yml).

![Local TypeScript command output](ex3/typecheck.png)

*Local TypeScript gate runs tsc --noEmit in both feed projects.*

![Local ESLint command output](ex3/eslint.png)

*The ESLint command completes with the zero-warning threshold enabled.*

![Local Vitest result](ex3/vitest.png)

*Vitest reports seven passing regression tests.*

![Local headless Playwright result](ex3/playwright.png)

*Chromium passes all three application journeys in the local verification run.*

![GitHub Actions workflow source](ex3/workflow.png)

*Checked-in GitHub Actions workflow. This image shows configuration, and hosted execution is pending.*

## Exercise 3.2 — Job-Winning Web Developer Skills in 2026

Basic CRUD demonstrates that a developer can connect a UI to a store. Its scaffolding is widely reproducible by generators. An engineering portfolio offers stronger evidence when it demonstrates who can write, how bad input fails, how repeated events behave, and how regressions are caught. Vibe coding can help explore an idea quickly. Taking generated output on trust leaves the developer unable to explain a failure or defend an authorization boundary. In the 2026 Stack Overflow survey, 9,452 of 13,648 respondents to the optional, multi-select question (69.3%) selected plausible but incorrect code among the AI mistakes that cost them or their teams the most time in the prior year. The question measured selected sources of time loss, so frequency of encountering such mistakes cannot be inferred from that percentage. [Stack Overflow disruption question](https://survey.stackoverflow.co/2026/technology/data/disruption)

The August 2026 Stanford study placed employment for 22–25-year-olds in AI-exposed occupations 19% below a benchmark in which it kept pace with their less-exposed peers. It presents descriptive evidence across occupations. The estimate does not establish a 19% fall in software vacancies or a causal effect of AI. This study gives context for the slide's career discussion, while the skill analysis below rests on concrete engineering outcomes. [Stanford Digital Economy Lab research](https://digitaleconomy.stanford.edu/app/uploads/2026/08/Canaries_August2026.pdf)

### 1. Strict Typing & Runtime Schemas

Strict TypeScript exposes mismatched shapes and missing values while editing and compiling. It cannot validate JSON from the browser, Firebase, or Pusher at runtime. Ex0 and Ex1 use Zod for credentials and incoming post payloads. Ex1 applies a size and MIME schema before granting an upload URL. Ex2 uses Zod v4 for MCP tool arguments and structured output. Ex3 checks strict typing and reproduces malformed input and replayed deltas in Vitest, giving independent evidence at the static and runtime boundaries. GitHub ranked TypeScript first among languages by contributors in its 2026 Octoverse report. The slide's separate claim that 78% of modern React apps use Zod could not be verified from the cited survey ecosystem and is excluded from the conclusions. The State of JavaScript library survey measures respondent usage, without a denominator of React applications. [GitHub Octoverse 2026](https://github.blog/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/) · [State of JavaScript 2026 other tools](https://2026.stateofjs.com/en-US/other-tools/)

![Registration validation during the Ex3 browser run](ex3/ex0-validation.png)

*Ex0 registration displays runtime validation errors before opening a demo session.*

### 2. Modern Component Architectures

React 19 with Vite supports explicit application and effect lifecycles. Ex0 uses `createRoot`, one Firebase observer with teardown, and stable post keys. Delta updates replace the matching post while preserving the surrounding feed. Ex1 retains the same interaction model while replacing the publishing service with an upload flow. Keeping UI feedback separate from upload transport makes the preview testable and preserves a consistent interface during the migration. React Server Components and Next.js 16 are concepts from the slide. Both feeds use client-rendered React with separate Express backends. State of JavaScript 2026 ranks Vite first for build-tool usage and Rolldown first for satisfaction. The slide's precise 92% Vite satisfaction figure remains unverified. [State of JavaScript 2026 build tools](https://2026.stateofjs.com/en-US/libraries/build-tools/)

![React composer and preview in the earlier exercise](ex0/compose.png)

*The existing Ex0 composer shows local media preview and a stable feed layout.*

### 3. Robust Backend & Security

Ex0 and Ex1 check Firebase ID tokens for writes. Ex1 gives an authenticated requester a narrowly scoped S3 PUT with signed MIME and size headers, a conditional write header, and a five-minute expiration. The application verifies the staged binary signature before publishing metadata, keeping upload bytes out of the application upload path. Mongoose stores metadata, and Multer limits avatar uploads and checks bytes. Ex3 verifies the size boundary, MIME mismatch, and offline signing contract. The live database and object storage integration require credentials for further verification. The 2026 Stack Overflow database question records PostgreSQL usage at 57.9% among the 12,061 respondents to that question. The project uses MongoDB. PostgreSQL, OAuth 2.1, and cookie session/CSRF patterns are study topics for other architectures. [Stack Overflow 2026 technology data](https://survey.stackoverflow.co/2026/technology/data)

![Media selection and preview in the Ex3 browser run](ex3/ex1-preview.png)

*Ex1 previews a selected file before publishing it through the demo flow.*

### 4. Automated CI/CD & Observability

Type checking catches interface errors, lint checks maintainability and hooks, Vitest tests contracts at the boundary, and Playwright observes the browser as users interact with it. Ex3 orchestrates these checks in the local command and GitHub Actions. Ex2 complements pass/fail evidence with local navigation and interaction traces, a network waterfall, payload sizes and console output. Those observations can help localize a performance change to a resource or request. They describe the measured browser session. Deployment automation, production telemetry, Sentry, and OpenTelemetry remain conceptual here. [GitHub Actions Node.js guidance](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)

![Existing Ex2 local performance evidence](ex2/performance.png)

*The Ex2 dashboard displays local Chromium trace evidence collected before Exercise 3.*

### 5. AI Verification Discipline

An AI-generated fix needs a reproducible failure, a scoped diff, an accountable reviewer, and a check that the edit still applies to the source the reviewer saw. Ex2 bounds the agent to twenty steps and exposes proposal tools. Explicit dashboard approval applies a pending replacement against the reviewed source. Ex3 tests that proposals and rejections preserve the file and retains the stale-source and approved-write regression tests. The Ex3 browser run uses demo proposals. A live Gemini run has not been exercised. The slide's claim about 48% of tech leads requiring automated audit of AI-authored pull requests could not be substantiated. Stack Overflow publishes a different 48% result about trusting easily validated AI answers. [Stack Overflow 2026 AI analysis](https://survey.stackoverflow.co/2026/ai)

![MCP patch review in the Ex3 browser run](ex3/ex2-review.png)

*The running Ex2 dashboard shows the exact demo replacement and explicit review controls.*

### 6. MCP Tooling & Accessibility

Ex2 uses typed, allowlisted MCP tools and separate stdio and loopback HTTP transports to inspect source and browser evidence. The dashboard examines Playwright's accessibility tree alongside Chrome DevTools findings. Ex0 supplies building blocks for that inspection through labels, native dialogs, semantic buttons, and form submission. Ex3 exercises labeled controls and visible validation through Playwright. The captured tree verifies selected semantics and supports targeted review. A full WCAG 2.2 conformance assessment would require additional manual and assistive-technology checks. The European Accessibility Act and the related EN 301 549 standards are legal and technical references, with applicability and harmonisation governed by their own scope and status. This lab makes no compliance claim. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [European Commission accessibility standards](https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/european-accessibility-standards_en)

![Existing Ex2 Playwright accessibility tree](ex2/accessibility.png)

*Ex2 displays the accessibility tree gathered from the Ex1 demo by Playwright MCP.*
