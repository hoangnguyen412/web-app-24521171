# Lab 6

- Exercises 0-3 live in [ex](ex/), with shared verification commands in this folder.
- [Homework 1-6](hw/) are complete independent projects with individual source, lockfiles and quality gates.
- The [final verification matrix](docs/FINAL_VERIFICATION.md) distinguishes local tests, public demo behavior and blocked external provider checks.
- [Final Word report](docs/report/report.docx) contains the six homework bullets and screenshots.

The [public demo index](https://lab6-homework-demos-24521171.kh-ng-gian-l-1276.chatgpt.site/) links all six homework routes. Media uses explicitly labeled browser simulation. Public QA interfaces require their local MCP service for execution. Trackers use synthetic match data. Actual Firebase/Cloudinary/Pusher/MongoDB, Gemini and Sentry provider verification is scoped in the matrix.

Run `node lab6/scripts/build-public.mjs` from the repository root to assemble the six safe static builds. Run `python lab6/scripts/security-review.py` for the redacted tracked-source/history scan. Production dependency advisories retained by the required Mongoose 8 line are documented, mitigated at the connection boundary and not suppressed.
