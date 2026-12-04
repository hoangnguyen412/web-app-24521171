# Lab 5 Exercise 3 — Agentic Evidence Chat

Standalone Sprint 3 project for Exercise 3.1/3.2. It combines the authenticated room chat and MongoDB/Pusher realtime flow from Ex2 with progressive WebMCP tools, an evidence/FPS explorer, and explicit consent for agent-originated messages. Ex0–Ex2 remain untouched.

## Requirements

- Node.js 20.19+ (or a current Node 22 release supported by Vite)
- MongoDB Atlas or a replica-set deployment for Change Streams
- Firebase project with Authentication and Google provider enabled
- Pusher Channels app
- A browser that supports WebMCP for agent-tool discovery. Without it, the standard chat and manual evidence search still work.

## Configuration

1. From this directory install client dependencies: `npm.cmd install`.
2. Install server dependencies: `npm.cmd install --prefix server`.
3. Copy `.env.example` to `.env.local` and enter Firebase Web SDK values plus the Pusher public key and cluster.
4. Copy `server/.env.example` to `server/.env`. Enter the MongoDB URI, Firebase Admin service account values, and Pusher server credentials. Never put the Firebase private key or Pusher secret in Vite variables.
5. Enable Google sign-in in Firebase and authorize the Vite origin (default `http://localhost:5173`). Set `FRONTEND_ORIGIN` to that origin.
6. Use the same Pusher key/cluster in both env files. The Pusher secret and app ID remain server-only. Encode newlines in `FIREBASE_PRIVATE_KEY` as `\n` in the env file.

The bundled evidence records are sample data in `src/data/evidenceClips.js`; no live FPS/handcam data credential or source endpoint was supplied.

## Run

Terminal 1, backend (MongoDB connection and Change Stream):

```powershell
npm.cmd run dev:server
```

Terminal 2, frontend:

```powershell
npm.cmd run dev
```

Vite proxies `/api` to `http://localhost:3002`. For a separate API host, set `VITE_API_BASE_URL`.

## Features

- `searchEvidenceClips` searches by player and returns handcam/FPS sample records. It is registered with `readOnlyHint: true` and unregistered on component cleanup.
- `sendSupportMessage` requests a browser confirmation before its authenticated POST. A decline, cancellation, or missing confirmation API causes no write request.
- `useRealtimeRoom` creates a Pusher connection for the active `roomId`, uses a current callback ref, and unbinds, unsubscribes, and disconnects on room change/unmount.
- Firebase ID tokens are verified by the server. Sender identity comes from the verified token; client identity fields are not accepted.
- MongoDB Change Stream insert events broadcast the persisted message, including its string `_id`, to the room's Pusher channel.
- `public/llms.txt` documents the API contract, agent tools, security policy, and implemented limits.

## API and rate limits

- `GET /api/health`
- `GET /api/v2/rooms/:roomId/messages` — Firebase bearer token; up to 100 records.
- `POST /api/v2/rooms/:roomId/messages` — Firebase bearer token and `{ "text": "..." }`; 1–2,000 characters; max 30 authenticated POST attempts per Firebase UID per minute.

The limiter is in-process and suitable for the classroom single-server setup. A multi-instance deployment needs a shared rate-limit store. See `public/llms.txt` for security and agent rules.

## Verification commands

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd test --prefix server
```

No commands above or live browser/WebMCP/Firebase/MongoDB/Pusher integration have been run for this delivery. Configure real service credentials before expecting external sign-in or cross-client realtime behavior. The current evidence panel uses demonstration data.

## Project docs

- `project-rules.md` — scope and implementation rules
- `WBS.md` — completed/source-integrated work and verification state
- `LAB4_MIGRATION_ANALYSIS.md` — reuse decisions and migration mapping
- `public/llms.txt` — agent-readable API and security contract
