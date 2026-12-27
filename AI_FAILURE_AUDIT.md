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
| Exercise 1 | The final review found that the avatar path checked magic bytes after buffering but lacked the rubric's synchronous MIME filter. | Reuse the existing image MIME schema before buffering, while keeping post-parse magic-byte validation. | The shared Exercise verify command passed after a53a3fc. |
| HW6 | Initial draw E2E used an assertion string whose dash was replaced during shell encoding. | Use a Unicode escape in the assertion. | The browser test confirmed the draw reset with a later postponed fixture. See 7072b38. |

See the per-homework AI_FAILURE_AUDIT.md files for original observations. Live services and hosted CI are documented independently in lab6/docs/FINAL_VERIFICATION.md.

## Final verification observations

| Scope | Observed failure | Correction and evidence |
| --- | --- | --- |
| HW1 source contract | The original card labels and signing implementation did not fully match the HW4 contract. | Reuse the completed semantic card and folder-bound signing, alias routes, validation and regression tests in independent HW1 source. |
| HW2/HW5 public mode | Adding import.meta.env failed strict typecheck without Vite declarations. A live smoke check also found a misleading Connecting status. | Add local Vite client types and explicit Public UI preview / Local MCP required states. Remote CI and anonymous browser smoke checks cover the corrected output. |
| GitHub Pages | The feature branch was rejected by the github-pages deployment policy. | Preserve protection and limit Pages deployment to main. Publish the labeled static demos through authorized Sites hosting. No automatic merge or protection change. |
| Linux CI | Nested Playwright MCP and DevTools browsers failed with tool errors and Target closed. | Use the runner's installed /usr/bin/google-chrome. Keep sandbox policy and rerun the remote gates. A shared-memory argument alone did not resolve the failure. |
| Tracker subpaths | Concatenating an origin and relative path could produce a wrong propagation target. | Resolve the relative feed against location.href and add both homework subpath regressions. |
| Dependencies | Production audits found Firebase findings and MongoDB driver advisories inherited by required Mongoose 8. | Upgrade Firebase Web to 13.5.1 and Admin to 14.7.0, apply compatible fixes and enforce vendor MongoDB connection workarounds. Two critical package entries remain per media app. No force upgrade or suppression. |
| Test instrumentation | Added HW2 axe checks initially failed strict typing and then CSP blocked addScriptTag. | Narrow the optional browser property and inject test instrumentation with Playwright evaluate. Keep application CSP and check all captured workflow states. |
| Lighthouse harness | A Windows slash mismatch served 404s and produced zero scores in a discarded run. | Correct platform path containment, confirm app loading and rerun every audit. Only final app audits enter final evidence and Word. |
| Word report | Existing embedded images included older assignment captures. | Refresh final test and Lighthouse images while preserving six native homework bullets and 53 pictures, then render and inspect every page. |

The scripted agent uses a deterministic AI SDK test model and real local MCP tools. It is not a Gemini execution. Provider expiry rejection, real Firebase identities, hosted MongoDB, cross-session hosted Pusher and Sentry ingestion remain blocked by missing authorized configuration. The redacted security scan is heuristic and does not certify absence of every secret or vulnerability.
