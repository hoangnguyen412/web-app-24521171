# Repository instructions

## Scope
Each lab is an independent assignment. Edit only the requested lab and the specific shared files needed for it. Preserve unrelated changes and follow the nearest AGENTS.md for local commands.

## Environment and conventions
Use Node.js 24 for Lab 6 and install from the checked-in lockfiles with npm ci. On Windows, use npm.cmd if the PowerShell script wrapper is blocked. Follow existing module, naming, and formatting conventions. Keep changes focused and use regression tests to demonstrate behavioral fixes.

## Security
Keep tokens, .env files and service credentials out of Git and logs. Use .env.example for placeholders. Use explicit demo configuration for credential-free tests. Preserve production authentication, input validation, and human approval checks.

## Verification and review
For Lab 6, run npm run verify from lab6 after installing dependencies as described in lab6/ex/ex3/README.md. For other labs, use their documented commands. Separate local checks, hosted CI and live service results in PR evidence. Keep commits scoped and include affected paths, reproduction steps, test results and outstanding verification in the PR description. Follow the requested branch and publication instructions.
