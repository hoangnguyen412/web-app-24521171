# HW5 development instructions

Use Node.js 24 and run commands from lab6/hw/hw5. Review the exact lockfile APIs before changing MCP, Playwright MCP or AI SDK wiring. Run npm ci, npm run typecheck, npm run lint, npm test, npm run build and npm run test:e2e. Use npm.cmd on Windows when needed.

Keep secrets and raw browser snapshot text out of MCP results, logs, browser state, screenshots and Gemini prompts. Inspect only an operator-approved workspace and local route. Treat the agent as untrusted for writes. Keep the privileged review client private to the dashboard backend and require a developer's explicit decision before applying an exact preview. Do not loosen the loopback origin guard. For STDIO write diagnostics to stderr.

Keep HW1 and Exercise source out of scope. Take evidence from real local tool runs. Append to the combined report while preserving the existing HW1 section and its image bytes. Document observed failures and their retests in AI_FAILURE_AUDIT.md.

## Tool permissions

- scan_env_secrets and audit_wcag_route may run autonomously within the configured workspace and route.
- propose_a11y_patch requires a developer click on the review dialog. Preserve the SDK approval checkpoint and the backend check.
- Forbidden patterns include auto-approval, agent-provided arbitrary patches, remote audit targets, raw secret logs, and JSON-RPC diagnostics on stdout.
