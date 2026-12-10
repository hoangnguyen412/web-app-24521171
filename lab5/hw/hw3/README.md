# Lab 5 HW3 — Multi-room chat

Independent React JSX + Express + MongoDB Change Streams + Firebase Google sign-in + Pusher Channels project. The two fixed rooms are Community Appeal Hub (`community-appeal`) and Hen Ho Nhung Khong Yeu (`hen-ho-nhung-khong-yeu`). See `CODE_CONTRACT.md` for Slide 32 mapping.

## Local setup (Windows PowerShell)

Use Node.js 24. Run these from `lab5/hw/hw3`:

```powershell
npm.cmd ci
npm.cmd --prefix server ci
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
```

Configure a MongoDB Atlas deployment or local replica set in `server/.env`. Change Streams do **not** work on a standalone MongoDB instance. A local option, if `mongod` and `mongosh` are installed:

```powershell
mongod --replSet rs0 --dbpath C:\path\to\existing\data --port 27017
mongosh --eval 'rs.initiate()'
```

In Firebase Console, create a project, enable Authentication → Google provider, add `localhost` and your eventual Vercel domain to Authorized domains, then copy its public web config into frontend `.env`. Create a Firebase service account; set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` in `server/.env` (escape embedded newlines as `\n`). Never put the private key in a `VITE_` variable or commit the JSON file.

Create a Pusher Channels app. Put public key/cluster in frontend `.env`; put app ID, key, secret and cluster in server `.env`. Set `FRONTEND_ORIGIN` to the exact Vite origin used by your browser. Frontend `VITE_API_BASE_URL` may stay blank locally because Vite proxies `/api` to port 3003. For production set it to the public API origin.

In separate terminals:

```powershell
npm.cmd --prefix server run dev
npm.cmd run dev
```

Open the Vite URL and sign in with Google. REST history and sends require a Firebase ID token. Pusher private subscriptions use `/api/pusher/auth` with the same token. MongoDB stores messages and a single process-level Change Stream broadcasts inserts to the matching private room. Sender identity comes from the verified token. Without external credentials the login view shows a clear configuration message; there is no production auth bypass.

## Tests and manual acceptance

```powershell
npm.cmd test
npm.cmd --prefix server test
npm.cmd run lint
npm.cmd run test:browser
npm.cmd run build
```

Backend tests use a real ephemeral MongoDB replica set and a fake token verifier/Pusher publisher, testing 20 persistent messages, isolation and scoped broadcasts. The server `.npmrc` skips dependency install scripts; MongoDB Memory Server downloads its test binary when the integration test first runs, so the first test run needs network access. Frontend tests mock Pusher and API to check one client across room changes, cleanup, drawer state and message deduplication. Browser tests check the unauthenticated page, automated axe rules and actual 600px container behavior. These mocks do not prove live Firebase/Pusher connectivity.

With real credentials, open **two browser sessions** as signed-in users. Send at least 20 messages between both rooms, then verify: each session receives new messages without refresh; refresh preserves history; switching rooms never shows the other room; each message `_id` appears once. In Chrome DevTools Network → WS, filter Pusher connections and confirm one WebSocket per client session while sending/receiving all 20 messages. In Network, verify `/api/pusher/auth` returns 200 for the selected private channel and 401 without a token. Capture screenshots of both rooms, the mobile drawer open/closed, Network WS, and Lighthouse Accessibility report for the **authenticated chat**.

## Production deployment

1. Create MongoDB Atlas replica set and a database user; allow the backend host's network access. Copy the URI into Render's `MONGODB_URI` secret.
2. Configure Firebase Google provider and authorized frontend domain. Set Firebase Admin service account values as Render secrets.
3. Configure Pusher Channels. Set server ID/key/secret/cluster on Render and public key/cluster on Vercel.
4. Deploy backend from this repository using `render.yaml` (root `lab5/hw/hw3/server`), set `FRONTEND_ORIGIN` to the exact Vercel origin, and check `/api/health`.
5. Deploy frontend on Vercel with root directory `lab5/hw/hw3`; set all `VITE_FIREBASE_*`, `VITE_PUSHER_*`, and `VITE_API_BASE_URL` to Render origin. Build command `npm run build`, output `dist`; `vercel.json` supplies SPA fallback.
6. Test live Google login/logout, two-session private subscriptions, message persistence, 20-message WS count, drawer and Lighthouse. Record the actual deployed URL only after these checks.

No deployment URL or live external-service verification is claimed by this repository alone. See `AI_AUDIT.md` and `AI_FAILURE_AUDIT.md` for observed evidence and limits.
