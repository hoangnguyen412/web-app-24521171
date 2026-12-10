# HW2 WBS

| ID | Subtasks | Dependencies | Acceptance | Status |
| --- | --- | --- | --- | --- |
| 1 | Read slides, runtime docs; rules, WBS, audit | none | Conflicts and data boundaries recorded | DONE |
| 2 | Independent setup and fixtures | 1 | Install/build independently | DONE |
| 3 | Fail tests for validation, rate limit, consent, lifecycle, API | 2 | Red tests observed | DONE — API import initially failed; corrected path |
| 4 | Evidence API with pagination/telemetry | 3 | Real HTTP routes, bounded pages, errors | DONE — demo fixture served by Express |
| 5 | Read-only tools and 100/minute limit | 4 | Typed schema, no mutations | DONE |
| 6 | Appeal consent, validation, injection boundaries | 5 | Rejection/invalid input stage nothing | DONE — local staging only |
| 7 | Lifecycle registration and browser fallback | 6 | Cleanup verified, unsupported browser usable | DONE — native WebMCP NOT VERIFIED |
| 8 | Human viewer/chat, discovery files, 2-column contract | 7 | Responsive UI, files served, provenance visible | DONE |
| 9 | Tests, build, native check, docs/commits | 8 | Actual outcomes recorded | DONE — native WebMCP NOT VERIFIED |
