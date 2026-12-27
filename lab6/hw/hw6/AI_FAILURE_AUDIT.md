# HW6 AI failure audit

| Observed failure | Cause | Fix and verification |
| --- | --- | --- |
| The initial draw E2E could not find the score despite a successful streak reset. | The shell encoding replaced the literal en dash in the test with a question mark. | Use an explicit Unicode escape and rerun Chromium. The draw reset and later postponed fixture passed in 7072b38. |
| One redundant E2E rerun could not bind port 4186. | A previous verification run was still using the standalone preview on that port. | Wait for the active suite to finish and rerun the final capture on the same fixed port. |

The [repository audit](../../../AI_FAILURE_AUDIT.md) consolidates observed Lab 6 failures and related commits.
