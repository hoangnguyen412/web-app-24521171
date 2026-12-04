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

Ảnh Exercise 1.2 và Sprint 2 là phạm vi sau: Mongoose 8 Reel schema/counter, atomic endorse API, UI PATCH wiring và stress testing. Không đưa vào Ex1.1 frontend.

Demo clips dùng video mẫu công khai để kiểm tra playback; nội dung không phải footage Himass/TanVuu. Mạng và chính sách autoplay của browser có thể ảnh hưởng tải; video muted/playsInline để đáp ứng điều kiện autoplay thông thường.
