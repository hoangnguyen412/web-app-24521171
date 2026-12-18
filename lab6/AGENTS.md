# Lab 6 instructions

Run npm ci in lab6 and each of ex/ex0, ex/ex1 and ex/ex2 before verification. Run npx playwright install chromium from lab6. Run npm run verify in lab6, or run typecheck, lint, test and test:e2e individually. Exercise READMEs describe each standalone app.

Use strict TypeScript and runtime Zod validation in the feed frontends. Keep server-only credentials and object storage signing in the backend. Preserve Firebase token verification for production writes and keep demo fixtures separate. Keep Ex2 on loopback, constrain workspace access to the allowlist, and require explicit human approval for file writes. Preserve stdio for MCP frames and send diagnostics to stderr.

Confine changes to Lab 6 and its workflow. For regressions, capture the failing contract first, implement the smallest fix, and rerun the relevant gate. Include local gate results and any external-service gaps in review notes.
