# HW4 development instructions

Use Node.js 24 and run commands from this homework directory. Install with npm ci, then use npm run typecheck, npm run lint, npm test, npm run build and npm run test:e2e. Use npm.cmd on Windows when PowerShell disables npm.ps1.

Keep React 19, strict TypeScript and Zod validation for runtime inputs. Keep server credentials and Cloudinary signing in apps/api. Run mutations through Firebase Admin token verification before parsing data. Only verified provider metadata may produce a Post. Files upload directly to storage. Demo mode stays browser-only.

Keep original report screenshots in ../../docs/report/hw4/ and the combined Word report in ../../docs/report/. Preserve the Exercise workflow and place new GitHub Actions files at the repository root. Record failures and retests with their actual environment in AI_FAILURE_AUDIT.md.
