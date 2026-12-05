# Lab 4 · HW1 — Hẹn hò nhưng không yêu

Full-stack interactive card-swipe deck. Chỉ HW1: đề HOMEWORK 1 và contract slide 31–32. Xem [PROJECT_RULES.md](PROJECT_RULES.md) để phân biệt yêu cầu trên hình với lựa chọn triển khai.

## Mở nhanh bản demo — không cần MongoDB hoặc backend

Cần Node.js 22.12+ hoặc 24+, npm. Dependencies đã được cài trong workspace; chỉ cần `npm.cmd ci` khi chưa có `node_modules` hoặc mới clone.

```powershell
cd E:\report\web\lab\lab4\hw\hw1
# Chỉ chạy khi cần cài dependencies:
npm.cmd ci
# Frontend với dữ liệu mẫu, không cần .env:
npm.cmd run demo
```

Mở URL Vite in ra, mặc định `http://127.0.0.1:5173/`. Lần kiểm tra hiện tại đã chạy demo tại `http://127.0.0.1:5174/` bằng `npm.cmd run demo -- --port 5174 --strictPort`.

Demo hiển thị **DEMO · Dữ liệu mẫu**, dùng 5 hồ sơ hư cấu chung nguồn với seed, hỗ trợ đầy đủ swipe, bàn phím, undo, điểm số và reload. Lượt demo chỉ lưu trong localStorage của browser, không gọi API và không ghi MongoDB. Nút **Chơi lại demo** xóa lượt demo của phiên hiện tại, giữ dữ liệu database. Xóa dữ liệu trình duyệt sẽ mất lượt demo. Nếu storage bị chặn/hỏng, giao diện báo lỗi; bật storage hoặc dùng cửa sổ thường. Lịch sử hỏng có thể phục hồi bằng Chơi lại demo.

## Chạy đầy đủ với MongoDB thật

Cần MongoDB local đang chạy hoặc URI Atlas. Bản database không tự chuyển sang demo khi API lỗi.

Terminal 1 — cấu hình, seed và chạy backend Express:

```powershell
cd E:\report\web\lab\lab4\hw\hw1
# Tạo .env lần đầu, giữ file đã cấu hình nếu có:
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Sửa MONGODB_URI trong .env bằng editor.
# Mặc định mẫu: mongodb://127.0.0.1:27017/lab4_hw1
npm.cmd run seed
npm.cmd run server
```

Terminal 2 — chạy frontend:

```powershell
cd E:\report\web\lab\lab4\hw\hw1
npm.cmd run dev
```

Mở URL frontend Vite in ra, chọn **MongoDB thật** nếu cần. API mặc định `http://127.0.0.1:3001`, Vite proxy `/api` về đó. URI nằm ở server trong `.env` (gitignored), không đưa vào frontend. Thiếu URI thì backend báo `MONGODB_URI missing`; kết nối thất bại không tạo dữ liệu demo thay thế. Seed upsert 5 hồ sơ hư cấu, không xóa swipes đã lưu.

Nếu đổi `PORT` backend trong `.env`, đổi target proxy trong `vite.config.js` tương ứng. Chưa có deploy hosting trong phạm vi bài.

| Cách chọn | Chế độ mặc định |
| --- | --- |
| `npm.cmd run demo` | Demo local, không cần backend |
| `npm.cmd run dev` | API Express + MongoDB thật |
| Link Bản demo / `?mode=demo` | Ép demo, bất kể lệnh khởi động |
| Link MongoDB thật / `?mode=database` | Ép gọi API thật, cần backend |

Các link tải lại trang. Hai history tách biệt, không tự chuyển/sao chép dữ liệu giữa demo và MongoDB. Có thể dùng cùng frontend đang mở để demo cả hai chế độ sau khi bật backend.

## Kịch bản demo nhanh

1. Mở Bản demo, chỉ rõ nhãn dữ liệu mẫu và nơi lưu lịch sử.
2. Click vùng bộ thẻ hoặc Tab đến vùng đó. `→` thích Mai: +10; `↑` đặc biệt Minh: -5, tổng 5; `←` bỏ qua Linh: -5, tổng 0.
3. `Backspace` hoàn tác Linh trước, rồi Minh: đúng LIFO, card và điểm tự khôi phục. Các nút có cùng tác dụng.
4. Kéo thẻ ngang/lên hơn 50px bằng pointer. Tap, kéo xuống hoặc hủy pointer không swipe. Khoảng cách hiển thị được giới hạn để thẻ không bay quá xa.
5. Reload để thấy lịch sử demo còn giữ. Vuốt hết deck rồi undo; dùng Chơi lại demo để trình bày lại từ đầu.
6. Khi có MongoDB, chạy seed/backend và chọn MongoDB thật. Vuốt rồi reload để kiểm tra history database. Demo cũ vẫn riêng biệt.

Khi focus ở nút, dùng Enter/Space để kích hoạt nút; phím swipe không cướp thao tác của button/input. Điểm tính trực tiếp từ history: LIKE +10, PASS -5, SUPER_LIKE -5, giữ nguyên công thức slide (chỉ LIKE được +10).

## Responsive và trải nghiệm

- Desktop: intro, deck, thống kê thành ba cột.
- Tablet ≤1100px: intro và deck hai cột, thống kê ở dưới.
- Mobile ≤720px: một cột, thống kê theo grid areas, history dễ đọc; có điều chỉnh thêm cho màn <360px.
- Nút chính từ 48px, chữ nội dung 13–15px, focus outline, reduced motion, hướng dẫn touch. Font hệ thống và CSS gradient/emoji không cần tải ảnh/font ngoài.
- Có loading, empty, hết deck, thông báo thao tác, error/retry và link mở demo khi backend chưa sẵn sàng. Database mode chỉ cập nhật history sau server xác nhận; lỗi ghi buộc tải lại trước thao tác mới.

Các breakpoint trên được chỉnh và rà source/CSS; **chưa xác minh bằng browser rendering hoặc thiết bị touch thật** vì browser host/native pipe vẫn không kết nối được. Không tuyên bố đã kiểm tra desktop/mobile trực quan.

## API và dữ liệu

| Endpoint | Kết quả |
| --- | --- |
| GET `/api/profiles` | 200, profile theo order, truy vấn lean |
| GET `/api/swipes?sessionId=<uuid>` | 200, history theo position |
| POST `/api/swipe` | Body `{ id, sessionId, profileId, type }`; 201 mới, 200 retry cùng id/payload |
| DELETE `/api/swipe/:id?sessionId=<uuid>` | 204 khi xóa đúng đỉnh stack |

`id` và `sessionId` là UUID v4. Type: LIKE/PASS/SUPER_LIKE. 400 cho dữ liệu không hợp lệ; 409 khi sai card đầu queue, sai đỉnh undo hoặc id dùng với payload khác. GET history và DELETE là bổ sung triển khai để persistence/undo đầy đủ; slide nêu GET profiles và POST swipe.

Profile có id, name, age, occupation, bio, interests, color, emoji, order. Swipe có id, sessionId, profileId, type, position, timestamps. Unique indexes bảo vệ position/profile trong phiên; session write lock cho **một tiến trình API demo**, không phải hệ phân tán. UUID phiên không thay thế authentication. Chặn localStorage sẽ khiến database mode chỉ giữ UUID tạm trong lần mở trang.

Source: `src/SwipeDeck.jsx` (UI), `src/deck.js` (derived logic), `src/demo.js` (local demo), `src/api.js`/`src/mode.js` (chọn nguồn), `shared/profiles.js` (dữ liệu chung), `server/` (Express/Mongoose/seed).

## Bằng chứng kiểm tra và phần còn mở

- Lượt triển khai trước: **12 tests PASS**, gồm API với MongoDB tạm thật; production build PASS.
- Lượt hoàn thiện này: **5 kiểm tra mới PASS** cho demo persistence, undo/reset/isolation, lỗi storage/abort, API mode không fallback và nhãn/reset UI. Không chạy lại toàn bộ tests hoặc production build theo yêu cầu.
- Dev demo server khởi động thành công; HTML và 5 module/CSS trả 200, CSS parse thành công. Smoke check này không thay browser rendering.
- **NOT VERIFIED:** layout/chuột/touch/console trong browser thật và kết nối MongoDB/Atlas của người dùng. Integration trước đó dùng MongoMemoryServer tách biệt, không dùng URI người dùng.

Lệnh kiểm tra khi cần (không bắt buộc chạy lại để mở demo):

```powershell
# Chỉ kiểm tra phần mới:
npm.cmd test -- src/demo.test.js src/SwipeDeck.test.jsx -t "opens sample|keeps demo|reports corrupted|explicit database|labels demo"
# Toàn bộ test / build nếu sau này sửa thêm:
npm.cmd test
npm.cmd run build
```

API tests tự chạy một tiến trình MongoDB tạm thật qua `mongodb-memory-server`; lần đầu có thể tải binary, cache trong `.verification/mongodb-binaries`. Frontend tests dùng jsdom/API mock; không phải kiểm tra trực quan.

Xem [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md) cho task/commit mapping và [AI_AUDIT.md](AI_AUDIT.md) cho bằng chứng, giới hạn và sự cố thực tế.
