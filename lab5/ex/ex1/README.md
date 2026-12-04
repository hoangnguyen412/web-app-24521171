# Lab 5 Exercise 1.1 — Vertical Reels

Standalone React/Vite frontend for the short-video evidence reel exercise. The feed uses dynamic viewport height and mandatory vertical scroll snap. Each card observes its video visibility and attempts muted playback when at least 75% visible; offscreen videos pause.

## Run

```powershell
npm.cmd install
npm.cmd run dev
```

Project có lockfile độc lập. Trong lần chuẩn bị hiện tại, npm install bị chặn khi đọc cache Windows (`EPERM`); việc test/lint/build dùng chung `node_modules` có sẵn ở Ex0. Nếu lỗi cache tái diễn, thử cache npm ở thư mục workspace bằng `npm.cmd install --cache .npm-cache`.

## Checks

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

Demo videos use the public MDN flower sample and are illustrative only, not Himass or TanVuu match footage. Playback needs network access. Autoplay is muted and inline. Exercise 1.2 Express/Mongoose endorsement backend is not part of this frontend project yet.

Automated results: 2 tests pass, ESLint passes with no warnings, and Vite production build succeeds. Browser rendering/autoplay and measured 60 FPS remain unverified because the Windows computer-use runtime could not connect.
