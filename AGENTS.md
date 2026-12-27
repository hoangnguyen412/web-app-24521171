# Repository instructions

## Layout and stack

- Lab 1-6 live under lab1 through lab6. Each groups exercises in ex/ and homework in hw/.
- Preserve standalone entry points for static HTML, CSS and JavaScript and earlier React projects. Use the closest README for their setup.
- Lab 6 uses React 19, strict TypeScript, Vite, Zod, Express 5/Mongoose 8 where applicable, MCP v2 for QA tools, and Sentry for tracker observability. Workspaces use apps/web, apps/api or packages/mcp-audit-server where required.

## Local checks

- Use Node.js 24 for Lab 6. Run npm ci in each project before running its checks. Use npm.cmd if PowerShell blocks npm.ps1.
- For homework run npm run typecheck, npm run lint, npm test, npm run build, npx playwright install chromium and npm run test:e2e. Use the project's README for provider or browser setup.
- For Exercises run npm run verify in lab6 after installing the Exercise lockfiles per lab6/ex/ex3/README.md.
- Keep GitHub Actions workflows at the repository root. Distinguish local checks, hosted jobs and live services.

## Security and AI approvals

- Keep secrets outside Git, browser bundles and diagnostics. Commit .env.example only with safe placeholders. Scan metadata and redact values.
- Preserve server-side authentication, bounded input validation, signed direct media uploads and separate local fixtures. Forbid production auth bypasses, hardcoded credentials, dead Heroku endpoints, GridFS stream imports and legacy ReactDOM.render in Lab 6.
- Agents may run scoped read-only MCP tools autonomously. Require explicit human approval for mutations and enforce it at the execution boundary. Validate origin and workspace scope. Emit only JSON-RPC on STDIO stdout and write diagnostics to stderr.

## Git and PRs

- Keep changes and commits scoped. Preserve user files and unrelated edits. Follow the requested branch, push and deployment instructions.
- Include tests, reproducible steps and outstanding verification in PR evidence. Never turn failures into silent passes or rewrite history to hide a finding.
- Preserve main protection: PR required, strict GitHub Actions Lab 6 submission gate and administrator enforcement; no force push or deletion. Keep the required status reporting on every PR, with explicit scope detection for the Lab 6 matrix. Required reviewer count is zero, so do not describe this as peer approval.

## Final Lab 6 publishing boundary

- The six independent homework projects can be bundled as labeled static previews by `node lab6/scripts/build-public.mjs`. Media previews simulate storage in the browser. Hosted QA previews never connect to or expose the local filesystem tools.
- Keep the real Firebase, Cloudinary, MongoDB, Pusher, Gemini and Sentry integrations intact. Record missing service access as blocked. Never invent provider evidence or include credentials in a preview archive.
- Preserve the Pages environment deployment policy. The feature branch may build the artifact, while the Pages deploy job is restricted to main. Use an authorized alternative host for public demos instead of loosening protection or merging automatically.
- Media database connections must use an operator-controlled direct MongoDB seed list. Preserve the advisory workarounds in mongoConfig.ts while the required Mongoose 8 line retains driver findings. Do not claim a clean dependency audit when npm still reports them.
- Run `python lab6/scripts/security-review.py` after final edits. The scanner emits paths and rule identifiers only. Use `lab6/docs/FINAL_VERIFICATION.md` and its evidence JSON for verification scope.
