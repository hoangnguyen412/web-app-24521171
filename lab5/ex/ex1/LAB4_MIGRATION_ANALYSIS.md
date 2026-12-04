# Lab 4 → Lab 5 Exercise 1.1 Migration

Rà `lab4/ex/ex1`, `ex2`, `ex3` và Lab 5 Ex0.

| Source hiện có | Tình trạng thực tế | Hướng xử lý |
|---|---|---|
| Lab 4 Ex1 | React 19/TypeScript lazy route và Suspense skeleton | Không dùng làm app base do scope reels và khác JS contract lựa chọn |
| Lab 4 Ex2/Ex3 | React Router master-detail, People; Ex3 có form, forum fetch và Express channel API | Tận dụng pattern accessible shell/tests khi phù hợp; không kéo routes/demo/server vào reels |
| SwipeDeck/ReelCard/video | Không tìm thấy trong source Lab 4 | Tạo feed/card mới trong Ex1; không tuyên bố là nâng cấp component đã tồn tại |
| react-ticker, MUI v4 | Không thấy trong manifests/source đã rà | Không thêm hai dependency; marquee bằng CSS và controls bằng HTML native |
| Lab 5 Ex0 | Independent evidence archive, React/Vite/RTL/ESLint | Ex1 dùng làm template cấu hình; không import source runtime hoặc sửa Ex0 |

Exercise 1.1 contract theo ảnh: full-height vertical reel feed với `100dvh`, mandatory scroll snap, video `object-fit: cover`, observer threshold 0.75, `play().catch()` và pause khi offscreen, observer cleanup, CSS marquee và semantic accessible controls.

Exercise 1.2 và Sprint 2 đã được thêm vào Ex1: Mongoose 8 Reel schema, atomic endorse API, UI PATCH wiring và count response. Stress/concurrency load test chưa chạy theo yêu cầu người dùng; API route test xác nhận `$inc` và options được gửi đúng cho model.

Lab 4 source audit found Express 5 only in `lab4/ex/ex3/server`; no Mongoose package/model/database connector or legacy Mongo callbacks/connection options were present to migrate. The new server therefore starts with `await mongoose.connect(MONGODB_URI)` and does not carry old connection flags forward.

Implemented API files are `server/models/Reel.js`, `server/routes/reels.js`, `server/app.js`, `server/index.js`, `server/middleware/errorHandler.js`, and `server/scripts/seed.js`. `GET /api/v2/reels` supplies the feed; PATCH endorse updates via `$inc` and returns the persisted counter. Frontend accesses these routes through the Vite `/api` proxy.

Demo clips dùng video mẫu công khai để kiểm tra playback; nội dung không phải footage Himass/TanVuu. Mạng và chính sách autoplay của browser có thể ảnh hưởng tải; video muted/playsInline để đáp ứng điều kiện autoplay thông thường.
