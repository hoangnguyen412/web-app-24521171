# Sprint 3 Verification Record

Date: 2026-11-24

This record contains observed test and HTTP results. It does not claim a browser or Slow 3G check that was not performed.

## Automated checks

| Check | Observed result |
|---|---|
| Frontend `npm.cmd test` | 9 test files passed; 28 tests passed. Includes form validation, hook cancellation/stale-response tests, channel UI states, and hook requests against the real Express app over HTTP. |
| Backend `npm.cmd test` | 21 tests passed. Covers the three channel GETs, unknown IDs, CORS preflight and origin restriction, valid POST, invalid payloads, malformed JSON, and invalid channels. |
| Frontend `npm.cmd run build` | Vite production build completed successfully (33 modules transformed). |
| Hook network failure case | Unit test simulated HTTP 503 and a rejected fetch; the hook exposed an error state. |
| Channel-switch cancellation | Delayed-response tests observed the old signal become aborted on channel change and unmount; a late old response did not replace the selected channel's messages. |

## Live local checks

The API was started independently with `npm.cmd run dev` from `server/` and reported port 3001. The frontend dev server started on port 5173.

- `GET /api/channels/nasa/messages`: HTTP 200 with two JSON messages.
- `GET /api/channels/notNasa/messages`: HTTP 200 with two JSON messages.
- `GET /api/channels/invalid/messages`: HTTP 404 with `CHANNEL_NOT_FOUND` JSON.
- Valid JSON POST to the NASA channel: HTTP 201 with a generated message ID and trimmed values.
- POST with an unexpected field: HTTP 400 with `INVALID_PAYLOAD` JSON.
- CORS preflight from `http://localhost:5173`: HTTP 204, `Access-Control-Allow-Origin: http://localhost:5173`, and `Access-Control-Allow-Methods: GET,POST`.
- `GET http://localhost:5173/forum`: Vite returned the application HTML with HTTP 200. This confirms dev-server routing only; it does not prove browser rendering.

The Express app does not log request bodies or expected client errors. The server terminal showed its startup message; expected 4xx responses were returned as JSON. This document records the observed API/test outcomes rather than fabricating a server error log.

Final live request check on 2026-11-24 returned GET NASA 200, GET unknown channel 404, valid POST 201, and POST with an unexpected property 400. After those requests, the server terminal remained silent beyond its startup message; no stack trace or unhandled rejection was emitted.

## Not verified

- Manual Chrome DevTools Slow 3G testing, browser console inspection, and screenshots were unavailable. The computer-use helper failed to connect its native pipe during discovery, including after one retry and reset. Automated delayed-fetch tests are not a substitute for that manual browser check.
- Full visual rendering of `/forum` in a browser was not observed.

## Suggested evidence screenshots

1. `/forum` with the NASA channel selected and its messages visible.
2. `/forum` after switching to `esports-tribunal` or `notNasa`, showing the selected channel and matching messages.
3. Chrome DevTools Network panel under Slow 3G, showing an earlier channel request canceled after a rapid switch and the final channel response displayed.
4. Chrome DevTools Console after switching channels, showing no React warnings or unhandled promise rejections.
5. A terminal or API client showing the unknown-channel 404 and invalid-POST 400 JSON responses.
