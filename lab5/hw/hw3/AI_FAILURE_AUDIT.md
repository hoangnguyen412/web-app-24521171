# HW3 failure audit

## Observed failures and corrections

| Failure | Cause | Correction and evidence |
| --- | --- | --- |
| Initial copied Ex3 backend tests: 2 failed | Old `general` room and public `room-*` channel expectations conflicted with HW3 allowlist/private channels | Updated tests to HW3 rooms and scoped pipeline; backend rerun 3/3 passed before integration test. |
| MongoDB Memory Server import crashed with `Unexpected token BOM` | Copied root `package.json` began with a UTF-8 BOM; dependency scanner used raw JSON.parse | Removed BOM only in HW3 file; real replica-set backend test reran and passed. |
| Frontend had no tests on first run | Copied Vite config selected `src/**/*.test.jsx`, but none existed yet | Added focused hook and room tests; final frontend 3/3 passed. |
| Installing latest jest-dom failed peer resolution | `@testing-library/jest-dom` 8 required Vitest 5, project used Vitest 4 | Installed compatible jest-dom 6.9.1; tests executed. |
| First frontend test run hung | Test mock returned a newly allocated user object on every render, repeatedly retriggering fetch effect | Made mock user stable, then corrected JSDOM test to address CSS-hidden drawer button by class. Final frontend 3/3 passed. |
| `npm run lint` reported React hook errors | Ref assigned during render and synchronous reset in an effect | Moved room ref and state reset to explicit room-switch event; extracted shared auth/chat helpers; final lint rerun exit 0 with 0 errors and 0 warnings. |
| Initial npm audit showed high/critical dependency advisories | Copied older Ex3 dependency ranges | Updated to Firebase 13.5, Firebase Admin 14.6, Mongoose 9.13 and memory-server 12; production audits now 0 vulnerabilities, tests/build rerun. |
| First MongoDB Memory Server package install failed during postinstall | Binary download/cleanup collided with Windows package install | Added server `.npmrc` to skip install scripts; verified a fresh `npm ci`, then the real ephemeral MongoDB test downloaded/used its binary at test time and passed. |

No live Firebase, Pusher, hosted MongoDB or deployed site was represented as passing. No hallucinated URL, credentials or authenticated-chat Lighthouse score.
