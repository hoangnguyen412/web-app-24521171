# HW5 AI failure audit

| Observed failure | Cause | Fix and verification |
| --- | --- | --- |
| Strict typecheck rejected snapshot.content as unknown. | The embedded Playwright MCP bridge uses the MCP client result type for an unvalidated tool payload. | Parse the content array at the SDK boundary with Zod v4. Only validated text items contribute to the row count. The browser integration checks for a nonzero count from the fixture. |
