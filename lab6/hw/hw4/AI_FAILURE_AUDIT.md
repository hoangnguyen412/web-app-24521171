# HW4 AI failure audit

| Observed failure | Cause | Repair and verification |
| --- | --- | --- |
| The first attempt to start the MongoDB integration fixture through a shell-launched helper was rejected by the execution environment. | The launch and cleanup command was blocked before the test ran. | Moved startup into the test using Node child_process.spawn with a random loopback port and a fresh temporary data directory. The test passed on MongoDB 8.2.6 and reconnected to confirm metadata persistence. |
