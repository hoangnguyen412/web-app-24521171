# WBS — Lab 5 Exercise 1.1 Reels Frontend

**Trạng thái: Exercise 1.1 đã triển khai.** Bài 1.2 backend và Sprint 2 integration nằm ngoài implementation hiện tại.

| Task | Việc làm | Acceptance / kiểm chứng | Trạng thái |
|---|---|---|---|
| T0 | Đọc yêu cầu và rà Lab 4/Ex0 | Phân biệt source thật với ví dụ trên slide; không sửa project khác | DONE |
| T1 | Tạo tài liệu, Vite/React project độc lập | Rules, migration, WBS, README, scripts; lockfile generated/updated offline | DONE |
| T2 | Feed responsive scroll-snap | `100dvh`, vertical mandatory snap, cover video, responsive CSS | DONE (source/build) |
| T3 | Observer autoplay lifecycle | threshold 0.75; play rejection handled; offscreen pause; disconnect cleanup; mock tests | DONE (2 tests pass) |
| T4 | Marquee and accessible actions | CSS keyframes hint, reduced motion, semantic buttons, 44px targets | DONE |
| T5 | Verify | test/lint/build and browser if available; report observed results | PARTIAL |

## Kết quả kiểm tra thực tế

- `npm.cmd test`: 1 test file, 2 tests passed. Bao gồm threshold playback, offscreen pause, observer disconnect và semantic controls.
- `npm.cmd run lint`: pass, 0 errors, 0 warnings.
- `npm.cmd run build`: pass, Vite 8.3.8.
- `npm install` trực tiếp tại Ex1 bị `EPERM` khi npm truy cập cache trong profile người dùng. Để chạy kiểm tra, dùng chung bộ `node_modules` đã có trong Ex0 (cùng manifest/phiên bản trước khi bỏ dependency router); `package-lock.json` Ex1 đã cập nhật offline. Cần xác nhận cài sạch độc lập ở máy người dùng bằng `npm.cmd ci`/`npm.cmd install`.
- Browser UI không kiểm tra được: computer-use native pipe không khởi tạo được. Không xác nhận bằng mắt scroll snap, mobile layout, tải video hoặc autoplay browser; unit test observer không thay kiểm tra browser.
- Không đo FPS; không tuyên bố đạt 60 FPS chỉ từ build.

Exercise 1.2 image specifies Express 5/Mongoose 8 atomic `$inc` at `PATCH /api/v2/reels/:id/endorse`, numeric nonnegative endorsements with default 0, validators, 404 and error forwarding. Those are intentionally listed in migration notes for the next exercise, not counted as missing from Exercise 1.1.
