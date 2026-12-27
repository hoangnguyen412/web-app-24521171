# Lab 6 AI failure audit

This audit summarizes failures observed during the Lab 6 implementation. Evidence is scoped to local tests or inspection unless stated otherwise.

| Scope | Observed issue and cause | Engineering fix | Verification and commit |
| --- | --- | --- | --- |
| HW1 | Strict TypeScript failed when the React plugin and configuration resolved Vite 7 and Vite 8 types. Vitest initially picked the parent Exercise config. | Align the web workspace with Vite 8 and give HW1 a local unit-test config. | Typecheck, production/demo builds and Vitest passed. See 0bde519 and fe7dabd. |
| HW1 | The first Lighthouse preview collided with Playwright's running Vite preview. The packaged Word renderer lacked local dependencies and the fallback Word automation stalled. | Run Lighthouse after preview teardown. Verify Word layout via an independent render and check image bytes separately. | Desktop/mobile Accessibility measured 100. Word pagination and embedded image bytes were checked. See 0d4fd94. |
| HW2 | The initial MCP v2 client invocation used the older argument signature. A Playwright MCP audit asked the supplied-context factory to create a second isolated context. | Use v2 request options and reuse the existing isolated context. | STDIO discovery and live Chromium fixture re-audit passed. See 9ec4cff and e96b7a8. |
| HW3 | A draw fixture contained a defeat, and initial table points put the team in the wrong demo position. Node ESM also rejected a JSON import without an attribute. | Use an actual draw and correct baseline points. Import the fixture with a JSON attribute. | Unit and browser suites passed. See 8fc4133, d2c69a3 and fd087fd. |
| HW4 | The initial shell-launched MongoDB fixture was rejected before the integration test could run. | Launch the disposable instance from Node with an ephemeral port. | MongoDB 8.2.6 verified metadata after reconnect and duplicate prevention. See 016d4f3. |
| HW5 | Typecheck treated the Playwright MCP snapshot content as unknown. | Validate the content array with Zod and count only validated text rows. | Chromium verified the snapshot entries and the fixture's 3-to-0 change. See ad18db6 and 04cab4a. |
| Exercise 1 | The final review found that the avatar path checked magic bytes after buffering but lacked the rubric?s synchronous MIME filter. | Reuse the existing image MIME schema before buffering, while keeping post-parse magic-byte validation. | The shared Exercise verify command passed after a53a3fc. |
| HW6 | Initial draw E2E used an assertion string whose dash was replaced during shell encoding. | Use a Unicode escape in the assertion. | The browser test confirmed the draw reset with a later postponed fixture. See 7072b38. |

See the per-homework AI_FAILURE_AUDIT.md files for original observations. Live services and hosted CI are documented independently in lab6/docs/FINAL_VERIFICATION.md.
