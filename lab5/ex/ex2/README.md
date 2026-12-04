# Lab 5 Exercise 2 — Realtime Agentic Chat

Standalone React/Firebase/Pusher frontend and Express 5/Mongoose 8 backend. Exercise 2.1 implements Firebase Google sign-in and room-scoped Pusher subscription. Exercise 2.2 persists messages, verifies Firebase ID tokens on every history/write request, and broadcasts MongoDB insert events through Pusher. The Mongo `_id` is returned and included in the realtime payload so React can use it as a stable key.

## Requirements

- Node.js 20+
- MongoDB replica set or MongoDB Atlas (Change Streams are not available on a standalone MongoDB server)
- Firebase project with Authentication / Google provider enabled
- Pusher Channels app

## Configure

1. Install client packages from this folder: `npm.cmd install`.
2. Install API packages: `npm.cmd install --prefix server`.
3. Copy `.env.example` to `.env.local` and fill the Firebase web config and Pusher public key/cluster.
4. Copy `server/.env.example` to `server/.env`. Fill `MONGODB_URI`, Firebase Admin service account values, and Pusher app ID/key/secret/cluster. Keep private values only in `server/.env`; never put the Pusher secret or Firebase service account key in Vite variables.
5. In Firebase Console, enable Google sign-in and add the Vite host (for example `localhost`) to Authorized domains. Firebase web config can be obtained from Project settings → Your apps. Create a service account key for server credentials and put its project ID, client email and private key in `server/.env`; encode private-key newlines as `\\n`.
6. Create a Pusher Channels app. Use the same public key and cluster in `VITE_PUSHER_KEY` / `VITE_PUSHER_CLUSTER` and server Pusher settings; app ID and secret stay server-side.

## Run

Start the API (connects to MongoDB and opens the insert Change Stream) in one terminal:

```powershell
npm.cmd run dev:server
```

Start Vite in another terminal:

```powershell
npm.cmd run dev
```

Vite proxies `/api` to `http://localhost:3002`. Set `VITE_API_BASE_URL` only if the API is hosted elsewhere. Set `FRONTEND_ORIGIN` in server env to the exact browser origin.

## API

- `GET /api/health`
- `GET /api/v2/rooms/:roomId/messages` (Firebase bearer token required)
- `POST /api/v2/rooms/:roomId/messages` with `{ "text": "..." }` (Firebase bearer token required)

The API derives `senderUid`, `senderName`, and `role` from the verified token; client-supplied identity fields are rejected. Each MongoDB insert is broadcast to `room-<roomId>` with event `chat-message` and a string `_id`.

## Verification

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd test --prefix server
```

A missing-credentials screen/error is expected until environment values are configured. Full Firebase/MongoDB/Pusher end-to-end operation requires real credentials and a Change Stream-capable Mongo deployment; unit tests do not substitute for those services.
