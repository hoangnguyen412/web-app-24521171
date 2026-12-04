# Lab 5 Exercise 1 — Vertical Reels and Atomic Endorsements

Independent React/Vite frontend and Express 5/Mongoose 8 backend. The feed loads reel documents from MongoDB. Reel cards use `100dvh`, vertical mandatory scroll snap, `object-fit: cover`, and an `IntersectionObserver` threshold of 0.75 to play/pause muted video. Endorsement buttons call the API and show the counter returned from the database.

The included video URLs and seed records are illustrative demo content, not real match footage.

## Requirements

- Node.js 20+
- MongoDB local or hosted instance and a connection URI

## Setup

1. Install frontend dependencies from this directory:

   ```powershell
   npm.cmd install
   ```

2. Install API dependencies:

   ```powershell
   npm.cmd install --prefix server
   ```

3. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
4. Seed demo reels once:

   ```powershell
   npm.cmd run seed
   ```

5. Start the API in one terminal:

   ```powershell
   npm.cmd run dev:server
   ```

6. Start Vite in a second terminal:

   ```powershell
   npm.cmd run dev
   ```

Vite proxies `/api` to `http://localhost:3001`. Change `PORT` and the proxy target together if using a different local API port. `FRONTEND_ORIGIN` controls the API CORS allowlist when calling it directly.

## API

- `GET /api/health` checks that Express is serving requests.
- `GET /api/v2/reels` returns the reel documents and numeric endorsement counts.
- `PATCH /api/v2/reels/:id/endorse` atomically increments `endorsements` with `$inc` and returns the updated document counter. Invalid IDs return 400; unknown IDs return 404.

The Mongoose model stores `endorsements` as a Number with default 0 and minimum 0. Connection uses `mongoose.connect(uri)` without obsolete connection flags or callbacks. Errors are forwarded to Express 5 middleware.

## Checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd test --prefix server
```

Frontend tests cover observer lifecycle and API counter/error behavior. Backend route tests verify the atomic update arguments and HTTP responses using a model stub. They do not require MongoDB; for end-to-end database verification, configure `.env`, seed, and run the app against MongoDB.
