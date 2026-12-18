# Exercise 0
Run `npm ci` and `npm run dev -- --mode demo` for the local fixture. Any email and password of at least eight characters opens a demo session. Demo posts live in memory.

For live mode copy .env.example to .env.local, enable Firebase Email/Password and configure your API and Pusher. The API serves a JSON post array from GET /posts and accepts authenticated multipart POST /posts with media and caption. It returns a post with _id, authorUid, caption, mediaUrl and createdAt. Publish the same shape as post-updated on the feed channel.

Run npm test, npm run typecheck and npm run build.

Demo photo: https://unsplash.com/photos/SvWpsGpzG6g
