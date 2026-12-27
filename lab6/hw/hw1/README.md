# Lab 6 HW1 | Witness

Witness is the #JusticeForHimassTanVuu photo archive for Lab 6. It includes a newsfeed, Incident Stories, a personal review toggle and direct image publishing. Demo images and captions are illustrative.

## Run the demo

Use Node.js 24. From lab6/hw/hw1:

```sh
npm ci
npm run dev:demo
```

Open http://127.0.0.1:5177. For sign-in or registration, enter any syntactically valid sample email and a sample password with at least eight characters. Use New post to publish a PNG, JPG or WebP up to 5 MB. The demo simulates transfer progress, checks image headers and keeps session and posts in memory for that tab. Reloading resets the demo.

## Connect production services

Split the variables from [.env.example](.env.example) by section into apps/web/.env and apps/api/.env.

1. Enable Email/Password in Firebase Authentication and copy your Firebase Web configuration. Set the matching server project ID. Configure Application Default Credentials for Firebase Admin with a service account file outside the repository or with workload identity. The API checks token revocation as part of verification. [Firebase Admin token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
2. Provide a MongoDB URI with permissions to create collections and indexes. The API awaits model index creation before it starts listening.
3. Set the Cloudinary cloud name, API key and API secret. Use a cloud you control and the default delivery hostname res.cloudinary.com. The Node SDK signs the direct image upload for one hour. The server restricts publication to the expected public ID, image type, exact byte count and supported format. Cloudinary enforces its own storage limits on the direct request, and the app's 5 MB policy applies to ticket issuance and publication. Rejected or abandoned Cloudinary objects may need periodic cleanup. [Cloudinary signed client-side uploads](https://cloudinary.com/documentation/upload_images#generating_authentication_signatures)
4. Set a Pusher Channels app ID, key, secret and cluster. Only its public key and cluster go in web config. The feed subscribes to hw1-evidence-feed and processes post-created events by _id. Each subscription confirmation reloads the current snapshot to recover changes missed while disconnected. [Pusher Channels subscriptions](https://pusher.com/docs/channels/using_channels/public-channels/)

For development run npm run dev:api and npm run dev in separate terminals. The web app uses a Vite proxy to the API's default port 3071. To serve the built application on the same origin as the API, run npm run build followed by npm start, then open http://127.0.0.1:3071.

## Layout and upload contract

- apps/web/src/components contains the feed cards, Stories, forms and dialogs. hooks/useSocialFeed.ts merges the snapshot, verified publish response and Pusher messages by _id. It removes optimistic cards on rejection.
- apps/api/src contains the auth middleware, async Express routes, Cloudinary adapter and Mongoose models. The feed has descending createdAt and compound createdAt/_id indexes.
- shared/contracts.ts defines runtime schemas used by both apps. tests/unit covers contracts, adapters and the HTTP routes. tests/e2e covers the browser demo.

GET /api/v2/posts returns up to 50 posts. POST /api/v2/media/sign accepts mime and bytes and returns a signed one-hour Cloudinary ticket. The browser sends FormData directly to Cloudinary and gets progress events from XMLHttpRequest. POST /api/v2/posts claims the stored upload ID with a caption. Express validates ownership and checks Cloudinary's metadata before saving. Repeating the same completed claim returns the original post. Pusher delivery is attempted after the database write.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Set CHROMIUM_PATH to an existing Chrome or Chromium executable to use it for Playwright. The E2E suite starts a preview of the demo build on port 4177. To retake the screenshots, set HW1_CAPTURE to the absolute ../../docs/report/hw1 directory before running the suite. Lighthouse runs against npm run preview:demo after npm run build:demo. The original screenshots and Word report are in [the report directory](../../docs/report/).

Lighthouse Accessibility measured 100/100 on desktop and 100/100 on mobile for the local demo newsfeed. Playwright checks keyboard operation and runs axe on the feed, authentication forms and upload dialog. These measurements cover the tested browser states. A full WCAG 2.2 AA review would also need manual assistive technology checks.

Loopback API tests inject identity, storage and feed delivery doubles. The Cloudinary SDK signing call and the browser FormData contract are exercised with transport doubles. Production Firebase, MongoDB, Cloudinary and Pusher credentials were unavailable during verification. The separate HW1 GitHub Actions workflow was verified through its equivalent local commands.

## Final deployment and dependency review

The final integration uses Firebase Web 13 and Admin 14 with Node 24. These releases satisfy the Firebase v10+ contract. `GET /api/v2/health` returns only a cache-free status after service startup. The same-origin Express host serves the production frontend, so browser mutations do not need a wildcard CORS policy. Configure HTTPS at the host and authorize that exact host in Firebase before enabling real sign-in. The public preview is a separate labeled browser simulation and exposes no signing or database API.

Mongoose remains on the required major version 8. Its driver still has reported advisories. The connection boundary accepts only an operator-controlled direct `mongodb://` seed list, rejects SRV discovery, OIDC/authMechanismProperties and `timeoutMS`, and uses no OIDC callbacks. These enforce the vendor workarounds for [SRV validation](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c), [operation timeout](https://github.com/advisories/GHSA-77w5-j825-v4qm) and [OIDC configuration](https://github.com/advisories/GHSA-c5cf-gf4q-92vj). For Atlas, obtain its standard seed-list URI with TLS and SCRAM authentication. Runtime connection strings are never supplied by an HTTP user. Regression tests reject the disallowed configurations before opening a connection. The package scanner still reports the inherited findings, so this is a mitigation with residual dependency risk, not a vulnerability-free dependency claim. Upgrading to Mongoose 9 would depart from the slide contract and was not performed.

See [final evidence and hosted URL scope](../../docs/FINAL_VERIFICATION.md) before treating a local or public demo result as a live provider test.
