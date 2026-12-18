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
