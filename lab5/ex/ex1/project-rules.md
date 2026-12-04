# Project Rules — Lab 5, Exercise 1.1 (Reels Frontend)

## Phạm vi và nguồn yêu cầu

- Áp dụng trong `lab5/ex/ex1/`; đây là app độc lập. Không sửa `lab4/` hoặc `lab5/ex/ex0/`.
- Ảnh Exercise 1.1, Exercise 1.2 và Sprint 2 là contract của project này. Frontend và backend độc lập theo thư mục, kết nối qua API.
- Frontend dùng JavaScript/JSX, React, Vite, CSS thuần, Vitest và React Testing Library theo cấu hình Ex0; không thêm MUI/ticker. Backend dùng Node.js, Express 5, Mongoose 8 và env cho cấu hình database.
- Nội dung video/clip trong app là demo. Không tuyên bố đó là footage thật của người chơi.

## Yêu cầu Exercise 1.1

| ID | Yêu cầu | Acceptance |
|---|---|---|
| F01 | SwipeDeck thành feed cuộn dọc kiểu reels | Một scroller dọc, mỗi card chiếm viewport khả dụng; cuộn bằng touch, wheel và bàn phím |
| F02 | Viewport 100dvh, CSS `scroll-snap-type: y mandatory` | Shell/feed dùng dynamic viewport; card `scroll-snap-align: start`, không layout cứng 800px |
| F03 | Video phủ khung và crop phù hợp | `<video>` có `object-fit: cover`, muted, playsInline; overlay text không chặn thao tác cuộn |
| F04 | Autoplay theo vùng nhìn | `IntersectionObserver` threshold `0.75`; intersecting gọi `play().catch(...)`, out-of-view gọi `pause()` |
| F05 | Lifecycle an toàn | Observer gắn khi card mount, disconnect khi unmount; xử lý thiếu API và video ref; không để autoplay rejection thành unhandled rejection |
| F06 | Zero-dependency UI cho marquee/actions | CSS keyframes thay ticker; semantic HTML/button thay UI toolkit legacy; tôn trọng reduced motion |
| F07 | Responsive, truy cập được | Mobile và desktop dùng cùng feed; nút có label, focus-visible, vùng chạm tối thiểu 44×44px; captions/metadata đọc được |

## Nguyên tắc

- Effect chỉ dùng để đồng bộ browser API IntersectionObserver/video lifecycle; không dùng effect đồng bộ state suy diễn.
- Một observer mỗi card là lựa chọn dễ đọc và cleanup rõ; nếu chuyển sang observer dùng chung phải giữ hành vi và teardown.
- Observer dùng root feed để ngưỡng 75% tính trong scroller; cleanup gọi `disconnect()`.
- Gọi `video.play()` khi intersecting và bắt rejection; pause khi rời ngưỡng. Không yêu cầu quyền âm thanh tự phát: video luôn muted.
- Giữ dependency nhỏ; không đưa backend Express/Mongoose của Exercise 1.2 vào app 1.1.
- Dùng dữ liệu clip ổn định có `_id`, tránh index key. Dùng test mock IntersectionObserver để kiểm tra play/pause/cleanup.
- Không khẳng định 60 FPS chỉ từ CSS hoặc unit test; cụm trong tiêu đề đề bài là mục tiêu trải nghiệm, runtime profiler/performance measurement là evidence riêng.

## Cấu trúc

```text
lab5/ex/ex1/
├── project-rules.md
├── TASK_DECOMPOSITION.md
├── LAB4_MIGRATION_ANALYSIS.md
├── README.md
├── package.json / package-lock.json
├── vite.config.js / eslint.config.js / index.html
└── src/
    ├── main.jsx
    ├── App.jsx / App.css
    ├── components/ReelCard.jsx
    ├── hooks/useReelAutoplay.js
    ├── data/reels.js
    └── tests
```

## Workflow và kiểm chứng

Contract → test hành vi thiếu → implement nhỏ nhất → refactor. Chạy test, lint, build. Browser check phải ghi đúng viewport, autoplay, scroll-snap và console; nếu chưa mở browser thật thì ghi chưa xác minh. Không sửa bài khác.

## Backend and Sprint 2 contract

- Reel persistence uses MongoDB. endorsements is numeric, default 0, minimum 0; do not retain a String likes counter.
- PATCH /api/v2/reels/:id/endorse must use indByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true }) so concurrent increments are atomic.
- Provide a reel listing endpoint for the UI and seed script for local demo data. UI counter must use the response from the API/database.
- Read MongoDB URI, port and CORS origin from environment; commit only .env.example, never .env.
- Use async/await and Express 5 error middleware; avoid callback database connection patterns and obsolete connection options.
- Keep API and frontend install/start commands documented. Do not claim database integration tested unless a MongoDB URI was actually configured and exercised.
