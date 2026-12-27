# Lab 6 HW5 | Workbench

Workbench HW5 is a standalone derivative of HW2 with the Homework 5 code contract. It scans a workspace for redacted credential findings, checks a route with Playwright MCP, and lets a developer approve or reject an exact accessibility diff.

## Run the local demo

Use Node.js 24. From lab6/hw/hw5:

```sh
npm ci
npm exec --workspace @hw5/mcp-audit-server -- playwright install chromium
npm run dev
```

Open **http://127.0.0.1:4315**. On Windows, use npm.cmd if PowerShell blocks npm.ps1. You can set CHROMIUM_PATH to a local Chromium or Chrome executable instead of downloading the audit browser. The default demo copies the fixture to a fresh temporary workspace on each server start. Its source and environment file contain dummy values. Run **QA agent** for real local MCP calls in a scripted AI SDK scenario, or run each read-only tool from the sidebar. The agent pauses on the patch candidate. Open its diff, then choose Reject patch or Approve and apply. After applying, use Re-audit route on the patch screen. The comparison uses the audit attached to that proposal and an explicit second audit of the same route.

## Use an authorized local route

Copy [.env.example](.env.example) to .env. Set HW5_WORKSPACE to the absolute path of the authorized project and HW5_AUDIT_URL to the exact http://127.0.0.1 URL it serves. An optional HW5_PATCH_FILE enables patches for one relative HTML, JSX or TSX file under that root. Supported fixes cover missing accessible names where a stable element ID and data-qa-label provide the reviewed label, and skipped native headings. JSX targets with spread props and findings without a matching source element remain available for manual review. With no configured patch file your custom workspace is read-only.

To use Gemini, set HW5_MODE=gemini, GEMINI_API_KEY and optionally GEMINI_MODEL. The provider receives redacted findings and summarized accessibility rules, workspace-relative file metadata and the approved route. Raw snapshot text, full source, credentials and patch text stay local. The demo makes no Gemini calls.

## SDK and tool contract

- MCP: @modelcontextprotocol/server 2.6.0 with Zod v4 input and output schemas, annotations, structuredContent and tool errors. npm run mcp exposes STDIO. The dashboard uses two private in-memory MCP clients with separate write capabilities and a loopback-only UI API. There is no public Streamable HTTP endpoint. [Official MCP TypeScript tool API](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/servers/tools.md)
- Scanner: inspect bounded source, config and environment file types using TypeScript AST and regex. Git status information identifies local or changed .env files. Oversized files are skipped and make the result partial. Results expose file, line, rule and a fixed redaction marker.
- Audit: @playwright/mcp 0.0.88 runs browser_navigate and browser_snapshot in a fresh restricted Chromium context. A companion axe-core run supplies actionable rule results, including missing names and heading hierarchy. The slide's old page.accessibility.snapshot() call is represented here by the current browser_snapshot tool in tools/auditWcag.ts. The MCP text result is parsed at the SDK boundary. Only a count of tree rows and structured axe findings leave the audit tool. The bridge and Chromium close after success or failure. The embedded Microsoft bridge uses its compatible MCP v1 protocol library internally. The HW5 tool server is v2. [Official Playwright MCP snapshot documentation](https://playwright.dev/mcp/snapshots)
- Patch: Preview prepares a unified diff without writing. The browser decision endpoint checks Origin, Host and an in-session form token, then gives the private review client a single-use approval for that proposal. propose_a11y_patch applies the approved byte-for-byte original comparison and returns the diff, fix count and applied state. STDIO and the regular MCP client cannot write. Unrecognized markup patterns stay outside automatic patching.
- Agent: AI SDK 7.1.14 uses ToolLoopAgent with stopWhen: isStepCount(15) and toolApproval set to user-approval for propose_a11y_patch. The model loop ends at the pending approval request. The dashboard handles the developer decision and MCP write without another provider call. [Official ToolLoopAgent approval API](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent)

## Verify

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The local suite covers real STDIO discovery and text/structured result agreement and error handling, redaction, actual 15-step termination, path restrictions, one-use approval, stale files and rejection. Playwright runs the live local dashboard from a fresh fixture. It checks host/origin guards, the three tool workflows, legal keyboard focus and the post-approval re-audit. You can set HW5_CAPTURE to the absolute report screenshot directory before running Playwright.

Lighthouse Accessibility scored 100/100 on desktop and mobile for the local dashboard overview. The fixture went from three flagged rules to zero after an approved patch. A full WCAG review still requires manual checks. Gemini live calls were unavailable during verification. The [combined report](../../docs/report/report.docx) preserves the HW1 images and appends the HW5 screenshots.

## Hosted preview boundary

The `public-preview` Vite mode serves the interface only. It skips the loopback API connection and explicitly displays Public UI preview and Local MCP required. Tool execution stays disabled until the local service is used. The real scanner, browser audit and human-approved workspace writer are intentionally confined to the local dashboard. No live AI output is simulated on the public host. The final hosted URL and verification evidence are in [FINAL_VERIFICATION.md](../../docs/FINAL_VERIFICATION.md).
