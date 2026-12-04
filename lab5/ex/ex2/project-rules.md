# Project Rules — Lab 5, Exercise 2.1 + 2.2

## Sources and scope

- Implement the supplied Exercise 2.1, Exercise 2.2 and Sprint 3 images in this standalone `lab5/ex/ex2` project. Keep Lab 4 and Lab 5 Ex0/Ex1 unchanged.
- Frontend: React/JSX, Vite, Firebase modular Web SDK, Pusher JS and CSS. Backend: Node.js, Express 5, Mongoose 8, Firebase Admin and Pusher server SDK.
- Demo room/player/message labels are choices; do not present demo chat as official tournament data.

## Contracts

- `useRealtimeRoom(roomId, onMessage)` establishes one client/channel subscription for the current room. Its connection effect depends only on `roomId`; callbacks must use a ref so new messages do not reconnect.
- On room change/unmount, unbind the named event handler, unsubscribe the room channel, and disconnect the client. Handle missing public Pusher config without crashing.
- Initialize Firebase once and use modular `initializeApp`, `getAuth`, `GoogleAuthProvider`, `signInWithPopup`, `signOut`, and `onAuthStateChanged`.
- Send ID tokens in `Authorization: Bearer ...`. Server verifies with Firebase Admin. Ignore client-supplied `senderUid`, `senderName`, and `role`; derive identity from verified token and assign regular user role server-side.
- Message schema has `roomId`, `senderUid`, `senderName`, `role`, `text` and timestamps. Use `_id` serialized as a string for frontend keys.
- Authenticated POST persists a message. A MongoDB Change Stream watches only insert events and broadcasts to Pusher `room-${roomId}` / `chat-message` with `_id` included. The front end de-duplicates POST response and stream delivery by `_id`.
- Keep MongoDB URI, Pusher secret, Firebase Admin credentials and frontend Firebase/Pusher public config in environment. Commit `.env.example`, never `.env` or private key files.
- Express 5 async handlers use async/await and centralized error handling. No legacy connection flags/callback connection API.

## Structure and verification

`src/auth` owns Firebase; `src/hooks/useRealtimeRoom.js` owns Pusher lifecycle; `src/components` contains login/chat UI; `server/models`, `routes`, `middleware`, `services` separate persistence, API, token verification and change stream. Contract tests may use injected service/model stubs; clearly distinguish those from real Firebase/Mongo/Pusher integration.

Use focused tests, lint and production build. If service credentials are absent, complete code and document exactly which variables/services are needed; never claim end-to-end realtime verification without live credentials.

