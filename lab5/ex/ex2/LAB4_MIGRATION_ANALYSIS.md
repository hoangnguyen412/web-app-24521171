# Lab 4 → Lab 5 Exercise 2 Migration Analysis

## Existing source inspected

- `lab4/ex/ex3/src/hooks/useForumMessages.js` performs one-shot HTTP fetch with `AbortController`; it is not a WebSocket/Pusher subscription and has no persistent connection leak to patch.
- `src/forum/ChannelSwitcher.jsx` selects among demo channels and displays fetched messages. It has no auth/login or send flow.
- `src/form/FormContext.jsx` demonstrates small React context patterns but is not chat identity state.
- `lab4/ex/ex3/server/app.js` is Express 5 with in-memory channel routes and CORS. It has no Firebase Admin, Mongoose, Change Stream, Pusher, Message model or token middleware.
- `lab5/ex/ex1/server` contains a separate Express 5/Mongoose 8 pattern and env-based DB connection. Reuse the project conventions, not its Reel model/routes.
- Searches found no `useRealtimeRoom`, legacy Firebase v8 code, `react-ticker`/MUI requirement for this chat, or Pusher credentials in existing source.

## Required changes in Ex2

Create a standalone app and server. Use Firebase modular browser SDK for Google sign-in and auth-state lifecycle. Every write request carries a Firebase ID token; server verifies token and constructs sender UID/name/role from verified claims. Persist room messages with timestamps in Mongoose. API returns message `_id`; Change Stream watches insert and sends the normalized document to the matching Pusher room. The client hook connects only on room changes, reuses a callback ref, and unbinds/unsubscribes/disconnects on cleanup.

No live credential values are available from the existing repository; `.env.example` documents required configuration. Database, Firebase and Pusher end-to-end behavior must remain explicitly unverified until credentials and MongoDB Change Stream-capable deployment are supplied.
