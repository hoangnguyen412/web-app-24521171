# Lab 5 HW1 — Telemetry reels

React JSX frontend, Express 5 API and Mongoose 8 database. See `PROJECT_RULES.md` for the HW1/Slide 30 contract, `TASK_DECOMPOSITION.md` for WBS, `AI_AUDIT.md` for decisions and verification, and `SOURCES.md` for data provenance.

## Local fullstack demo

Use Node.js 24 and a MongoDB **replica set**. Transactions require a replica set, including for a single local node. Example with an installed `mongod` executable:

```powershell
mongod --replSet rs0 --port 27017 --dbpath C:\path\to\your\mongo-data
mongosh --eval 'rs.initiate()'
```

The database directory must exist. Use your own MongoDB installation or a managed replica set if these commands are unavailable. The test suite uses its own downloaded ephemeral MongoDB binary; it does not start a permanent database for the app.

In `lab5/hw/hw1`:

```powershell
npm.cmd ci
npm.cmd --prefix server ci
Copy-Item server/.env.example server/.env
Copy-Item .env.example .env
```

Set `MONGODB_URI` in `server/.env` to your replica set URI. Replace `DEMO_AUTH_TOKEN` with a long random local value; set `DEMO_USER_UID` to a fixed local demo identity. Set the **same** token in `.env` as `VITE_DEMO_AUTH_TOKEN`, and keep `VITE_DATA_MODE=api`. The Vite token is visible to browser users: this demo guard is only for localhost. Public deployment requires verified per-user authentication and removal of the shared browser token.

```powershell
npm.cmd --prefix server run seed
npm.cmd --prefix server run dev
```

In a second terminal:

```powershell
npm.cmd run dev
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` to Express on port 3001; local MP4 is served by Vite. The seed command only inserts absent reels and preserves signatures and counters on repeated runs. Clips remain visibly labeled **DEMO**: their player/stage mappings and telemetry are synthetic. Signing writes to MongoDB, and refreshing reads the persisted counter. A repeat signature from the same server UID and IP returns HTTP 409. To exercise the other contract route, use `PATCH /api/v2/reels/:id/endorse` with the same bearer token; the UI uses `POST /api/v2/reels/:id/signatures`.

The API provides `GET /api/v2/reels` as an array, `GET /api/v2/reels/:id/telemetry`, both signature routes, and errors as JSON. `_id` is a stable string. No client request body UID controls identity. Keep the API behind trusted local access; `req.ip` uses the direct socket address because proxy trust is disabled.

For a standalone fixture view, explicitly set `VITE_DATA_MODE=demo`. This uses local JSON and has no persisted signatures; use `api` for the fullstack demo. API failures surface as errors rather than switching to fixtures.

## Tests and build

```powershell
npm.cmd test
npm.cmd --prefix server test
npm.cmd run test:browser
npm.cmd run build
```

Backend tests start a real ephemeral MongoDB replica set and include a Chromium fullstack test. First run downloads MongoDB 8.2.6 and requires network access. `npm.cmd run test:browser` exercises the standalone fixture view on desktop and mobile emulation. The fullstack browser test verifies video, HUD, filtering, signing, duplicate response and counter persistence after refresh. See `AI_AUDIT.md` for measured results and remaining manual checks.
