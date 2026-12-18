# Exercise 1
Run npm ci, then npm run dev -- --mode demo. Sign in with any valid email and a password of eight or more characters to try the local fixture.

For live use, copy .env.example to .env and set the Firebase client and backend project, application-default credential path, MongoDB URI, AWS region, bucket, frontend origin, and media base URL. Supply AWS credentials through the AWS SDK credential chain. Enable Firebase Email/Password. Run npm run server and npm run dev in separate terminals.

Use an S3 bucket with private staging/ objects and an explicit expiration lifecycle rule for staging/. Serve only posts/ and avatars/ through the configured media URL. Permit the frontend origin to issue PUT with Content-Type and If-None-Match in the bucket CORS configuration. The backend role needs PutObject on staging/, posts/ and avatars/, and GetObject on staging/. Clients receive a signed conditional PUT for one staging key. The backend checks the uploaded signature with a bounded range read, then copies the object within S3 to the immutable public key. MongoDB stores the returned URL and post metadata.

Optional Pusher keys enable feed events. npm test, npm run typecheck and npm run build validate the local project. Live Firebase/MongoDB/S3/Pusher require configured services.

Multer 2.5.0 satisfies the slide's >=2.3.0 floor and addresses a subsequent security advisory. https://expressjs.com/ja/blog/2026-10-31-security-releases/

See the [Exercise 1 screenshots](../docs/report/report.md#exercise-1) and [shared Lab 6 quality gates](../ex3/README.md).
