# Lab 6 HW4 | Witness

Witness HW4 extends the separate HW1 #JusticeForHimassTanVuu photo archive with the signed-media code contract. It includes a newsfeed, Incident Stories, the Verify Evidence / Evidence Verified toggle and direct image publishing. Demo images and captions are illustrative.

## Run the demo

Use Node.js 24. From lab6/hw/hw4:

```sh
npm ci
npm run dev:demo
```

Open http://127.0.0.1:5184. For sign-in or registration, enter any syntactically valid sample email and a sample password with at least eight characters. Use New post to publish a PNG, JPG or WebP up to 5 MB. The modal previews the selected image before publishing. The demo simulates transfer progress, checks image headers and keeps session and posts in memory for that tab. Reloading resets the demo.

## Connect production services

Split the variables from [.env.example](.env.example) by section into apps/web/.env and apps/api/.env.

1. Enable Email/Password in Firebase Authentication and copy your Firebase Web configuration. Set the matching server project ID. Configure Application Default Credentials for Firebase Admin with a service account file outside the repository or with workload identity. The API checks token revocation as part of verification. [Firebase Admin token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
2. Provide a MongoDB URI with permissions to create collections and indexes. The API awaits model index creation before it starts listening.
3. Set the Cloudinary cloud name, API key and API secret. Use a cloud you control and the default delivery hostname res.cloudinary.com. Use a Cloudinary environment in fixed-folder mode for this slide contract. The server signs folder=evidence-feed, a unique bare public_id, allowed_formats, overwrite=false and the Unix timestamp. The browser sends those fields unchanged. The resolved asset ID is evidence-feed/<uploadId>. Cloudinary validates the signature timestamp against its own one-hour window. The browser checks freshness before XHR, and Express checks the ticket before and after provider verification. The TTL response is informational. [Cloudinary signature validity](https://cloudinary.com/documentation/authentication_signatures) The server restricts publication to the expected public ID, image type, exact byte count and supported format. Cloudinary enforces its own storage limits on the direct request, and the app's 5 MB policy applies to ticket issuance and publication. Rejected or abandoned Cloudinary objects may need periodic cleanup. [Cloudinary signed client-side uploads](https://cloudinary.com/documentation/upload_images#generating_authentication_signatures)
4. Set a Pusher Channels app ID, key, secret and cluster. Only its public key and cluster go in web config. The feed subscribes to hw4-evidence-feed and processes post-created events by _id. Each subscription confirmation reloads the current snapshot to recover changes missed while disconnected. [Pusher Channels subscriptions](https://pusher.com/docs/channels/using_channels/public-channels/)

For development run npm run dev:api and npm run dev in separate terminals. The web app uses a Vite proxy to the API's default port 3074. To serve the built application on the same origin as the API, run npm run build followed by npm start, then open http://127.0.0.1:3074.

## Layout and upload contract

- apps/web/src/components contains the feed cards, Stories, forms and dialogs. hooks/useSocialFeed.ts merges the snapshot, verified publish response and Pusher messages by _id. It removes optimistic cards on rejection.
- apps/api/src contains the auth middleware, async Express routes, Cloudinary adapter and Mongoose models. The feed has descending createdAt and compound createdAt/_id indexes.
- shared/contracts.ts defines runtime schemas used by both apps. tests/unit covers contracts, adapters and the HTTP routes. tests/e2e covers the browser demo.

GET /api/v2/posts returns up to 50 posts. POST /api/v2/media/sign (also POST /sign-cloudinary and POST /api/v2/sign-cloudinary) requires a Firebase bearer token, accepts mime and bytes and returns a signed one-hour Cloudinary ticket. The browser sends FormData directly to Cloudinary and gets progress events from XMLHttpRequest. POST /api/v2/posts claims the stored upload ID with a caption. Express validates ownership and checks Cloudinary's metadata before saving. Repeating the same completed claim returns the original post. Pusher delivery is attempted after the database write.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Set CHROMIUM_PATH to an existing Chrome or Chromium executable to use it for Playwright. The E2E suite starts a preview of the demo build on port 4184. To retake the screenshots, set HW4_CAPTURE to the absolute ../../docs/report/hw4 directory before running the suite. Lighthouse runs against npm run preview:demo after npm run build:demo. The original screenshots and Word report are in [the report directory](../../docs/report/).

Lighthouse Accessibility measured 100/100 on desktop and 100/100 on mobile for the local demo newsfeed. Playwright checks keyboard operation and runs axe on the feed, authentication forms and upload dialog. These measurements cover the tested browser states. A full WCAG 2.2 AA review would also need manual assistive technology checks.

Loopback API tests inject identity, storage and feed delivery doubles. The Cloudinary SDK signing call and the browser FormData contract are exercised with transport doubles. A separate MongoDB test opens a disposable loopback process, verifies the indexes, exercises concurrent claims and reconnects to confirm persistence. Set HW4_TEST_MONGOD to an absolute path to an installed mongod before running npm test.

The opt-in Cloudinary contract test sends one intentionally expired signed upload and one fresh upload to your fixed-folder test account, verifies the accepted asset and cleans up assets it created. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET and HW4_RUN_CLOUDINARY_LIVE=1 in the server shell before running npm test. It stays skipped without explicit opt-in. The one-hour provider enforcement is documented by Cloudinary. No provider request was verified live because test-account credentials were absent.

Local verification used MongoDB 8.2.6, 14 passing Vitest tests and three passing Playwright demo scenarios. Firebase, hosted MongoDB, Cloudinary and Pusher live interoperability are unverified. This homework uses the Lab 6 repository layout and its own commands.

## Final deployment and dependency review

The final integration uses Firebase Web 13 and Admin 14 with Node 24. These releases satisfy the Firebase v10+ contract. `GET /api/v2/health` returns only a cache-free status after service startup. The same-origin Express host serves the production frontend, so browser mutations do not need a wildcard CORS policy. Configure HTTPS at the host and authorize that exact host in Firebase before enabling real sign-in. The public preview is a separate labeled browser simulation and exposes no signing or database API.

Mongoose remains on the required major version 8. Its driver still has reported advisories. The connection boundary accepts only an operator-controlled direct `mongodb://` seed list, rejects SRV discovery, OIDC/authMechanismProperties and `timeoutMS`, and uses no OIDC callbacks. These enforce the vendor workarounds for [SRV validation](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c), [operation timeout](https://github.com/advisories/GHSA-77w5-j825-v4qm) and [OIDC configuration](https://github.com/advisories/GHSA-c5cf-gf4q-92vj). For Atlas, obtain its standard seed-list URI with TLS and SCRAM authentication. Runtime connection strings are never supplied by an HTTP user. Regression tests reject the disallowed configurations before opening a connection. The package scanner still reports the inherited findings, so this is a mitigation with residual dependency risk, not a vulnerability-free dependency claim. Upgrading to Mongoose 9 would depart from the slide contract and was not performed.

See [final evidence and hosted URL scope](../../docs/FINAL_VERIFICATION.md) before treating a local or public demo result as a live provider test.
