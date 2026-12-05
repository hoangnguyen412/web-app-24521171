# HW1 — AI Audit

## Phạm vi và bằng chứng ban đầu

- Đã đọc cả 6 hình. Lỗi cần tránh: lấy nhầm số “Homework 4” trong slide 31/32 để bỏ contract swipe của HW1; đưa tribunal/gallery vào HW1; tự cho SUPER_LIKE điểm dương trái công thức slide.
- Đây là rủi ro khi đọc đề, **không phải bug runtime đã quan sát**.
- `lab4/hw` chưa có source khi bắt đầu. Tài liệu này được tạo trước implementation theo yêu cầu.
- Không có yêu cầu chính thức phải có 3 bug hoặc AI_FAILURE_AUDIT.md cho HW1 trong các hình. Yêu cầu post-mortem trong hình tribunal thuộc bài khác.

## Kết quả kiểm chứng

Ngày kiểm tra: 2026-12-05 (Asia/Saigon).

Lần chạy cuối: `npm.cmd test` — **3 test files passed, 12 tests passed**; `npm.cmd run build` — **PASS**. Tổng cộng 3 logic tests, 5 frontend tests và 4 API/MongoDB tests. Không có commit/push.

| Hạng mục | Bằng chứng / kết quả |
| --- | --- |
| Dependencies | npm install hoàn tất; audit 0 vulnerabilities tại lần cài |
| Versions | Node v24.22.0; React 19.3.1; Express 5.3.0; Mongoose 8.24.12 |
| Logic | FIFO queue, LIFO restore, derived score +10/-5, ngưỡng gesture |
| Frontend | jsdom + API mock: keyboard, repeat/in-flight guard, pointer capture/up/cancel/threshold, reload history, lỗi ghi/reconcile, exhausted/empty deck |
| API | Supertest + Mongoose + MongoMemoryServer: MongoDB thật tạm; GET/POST/DELETE, persisted history, LIFO, isolation, idempotent retry, concurrent conflicting writes, bad payload/JSON/size, env guard |
| Production build | npm run build PASS, Vite 8.4.1 |
| Browser | NOT VERIFIED. Tool trả `Computer Use native pipe is unavailable` và `The browser access host is unavailable`; chưa chụp ảnh hoặc kiểm tra console/desktop/mobile/touch thật |
| MongoDB người dùng / Atlas | NOT VERIFIED; chưa có URI thật từ người dùng. Các test không dùng .env hoặc database người dùng |

## Sự cố thực tế và cách xử lý

### 1. Cài dependency không chạy được trong sandbox

- Quan sát: lần đầu npm install không trả tiến độ; dừng lần đó. Lần thử với cache trong HW1 và timeout ngắn trả `EACCES` khi fetch registry.npmjs.org.
- Xử lý: chạy lại npm install qua quyền network được công cụ duyệt, cache nằm trong `.verification/npm-cache` (gitignored). Cài thành công 242 packages, không sửa thư mục bài khác.
- Đây là lỗi môi trường, không phải bug nghiệp vụ.

### 2. Chưa đạt red assertion trước implementation

- Test logic được viết trước module `deck.js`. `npm test` ban đầu fail vì `'vitest' is not recognized` khi dependency chưa cài xong.
- Đây không phải bằng chứng assertion bắt lỗi logic. Không tuyên bố đã hoàn thành strict red/green TDD. Sau khi cài, toàn bộ test đã chạy pass với implementation.

### 3. Browser acceptance bị chặn bởi công cụ

- Browser inventory trả apps/browsers rỗng, native pipe và browser host unavailable.
- Không thay kết quả browser bằng jsdom pass. Ghi T07b NOT VERIFIED và checklist trong README.

## Quyết định phòng lỗi qua static review

- Không dùng effect/state riêng cho score/queue; derive từ profiles/history.
- Ref lock ngay trước await, không chỉ dựa vào disabled state; ignore repeated keydown, quản lý pointerId/cancel.
- Chỉ cập nhật history sau API thành công; lỗi mạng buộc reload để tránh đoán server đã ghi hay chưa.
- Backend whitelist fields, kiểm tra UUID/enum/card đầu queue; unique indexes, session write lock; undo chỉ đỉnh stack.
- Cleanup abort và mounted guard tránh state update khi unmount; không dùng credentials ở client.

Các mục trên là thiết kế và test phòng ngừa, không phải tuyên bố đã phát hiện/sửa bug runtime. Không có bug nghiệp vụ AI nào được quan sát trong các test hiện tại; không tạo bug giả để đủ số lượng.
