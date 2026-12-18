# Exercise 0
Run `npm ci` and `npm run dev -- --mode demo` for the local fixture. Any valid email and password of at least eight characters opens a demo session. Demo posts live in memory. The ridge image was generated for the exercise.

For live mode copy .env.example to .env, enable Firebase Email/Password, and configure Firebase browser settings, application-default credentials, MongoDB, and the two local origins. Supply both sets of Pusher settings for realtime events. Keep application-default credentials outside the repository. Run `npm run server` and `npm run dev` in separate terminals.

The API serves GET /posts and accepts authenticated multipart POST /posts with media and caption. It stores image files under .media and metadata in MongoDB. Each successful post can emit a post-updated delta on the feed channel.

Run `npm test`, `npm run typecheck` and `npm run build`.

See the [Exercise 0 screenshots](../docs/report/report.md#exercise-0) and [shared Lab 6 quality gates](../ex3/README.md).
