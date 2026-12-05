# HW1 — AI Audit

## Phạm vi và bằng chứng ban đầu

- Đã đọc cả 6 hình. Lỗi cần tránh: lấy nhầm số “Homework 4” trong slide 31/32 để bỏ contract swipe của HW1; đưa tribunal/gallery vào HW1; tự cho SUPER_LIKE điểm dương trái công thức slide.
- Đây là rủi ro khi đọc đề, **không phải bug runtime đã quan sát**.
- `lab4/hw` chưa có source khi bắt đầu. Tài liệu này được tạo trước implementation theo yêu cầu.
- Không có yêu cầu chính thức phải có 3 bug hoặc AI_FAILURE_AUDIT.md cho HW1 trong các hình. Yêu cầu post-mortem trong hình tribunal thuộc bài khác.

## Kết quả kiểm chứng

Ngày kiểm tra: 2026-12-05 (Asia/Saigon).

Lượt triển khai đầu: `npm.cmd test` — **3 test files passed, 12 tests passed**; `npm.cmd run build` — **PASS**. Tổng cộng 3 logic tests, 5 frontend tests và 4 API/MongoDB tests. Đây là bằng chứng lịch sử trước khi thêm chế độ demo; không dùng nó để tuyên bố đã build lại bản cuối.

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

## Lượt hoàn thiện HW1 — demo và responsive

### Phạm vi đã đối chiếu và thay đổi

- Đọc lại source và hình HOMEWORK 1, slide 31, slide 32. Giữ đủ arrow keys/Backspace, pointer, LIFO, derived score và backend Mongoose major 8. Không thêm gallery/tribunal.
- Theo ủy quyền mới của người dùng: thêm local demo có nhãn rõ, lưu history riêng trong browser; không cần URI/backend. Hồ sơ chuyển sang `shared/profiles.js`; seed server re-export cùng dữ liệu.
- Chọn mode qua lệnh `npm run demo` / `npm run dev` hoặc query; có chuyển mode trên UI. MongoDB mode giữ nguyên API thật và env guard, không silent fallback. Chơi lại demo không xóa MongoDB.
- Sửa CSS: font hệ thống thay tải Google Fonts, cỡ chữ đọc được hơn, nút chính ≥48px, explicit grid areas cho stats, breakpoint 1100/720/359px, hướng dẫn touch và reduced-motion; clamp transform khi kéo thẻ, giữ ngưỡng gesture theo pointer thật.
- Các thông báo loading, lỗi/empty và nơi lưu history phân biệt theo mode; link logo giữ chế độ đã chọn.

### Vấn đề phát hiện qua rà source (không phải runtime đã tái hiện)

- `getSessionId()` trước đây truy cập localStorage trực tiếp ngay trong khởi tạo React: nếu browser chặn storage, component có thể throw trước khi hiện error UI. Đã thêm UUID tạm cho database mode và thông báo rõ lỗi lưu demo. Test mới mô phỏng SecurityError để kiểm tra cách xử lý sau sửa; không tuyên bố từng quan sát lỗi trên browser thật.
- Giao diện trước dùng chữ 8–10px ở nhiều chỗ và Google Fonts ngoài mạng: không thuận tiện để demo trên màn hình nhỏ/offline. Đã tăng chữ, dùng font hệ thống; kết quả thị giác vẫn chưa xác minh do browser unavailable.

### Kiểm tra chỉ phần thay đổi

Theo yêu cầu không lặp toàn bộ test/build đã pass, chỉ chạy:

```text
npm.cmd test -- src/demo.test.js src/SwipeDeck.test.jsx -t "opens sample|keeps demo|reports corrupted|explicit database|labels demo"
Test Files: 2 passed (2)
Tests: 5 passed | 5 skipped (10)
```

5 skipped là các test UI cũ bị bộ lọc tên loại ra. Không có test fail. Bốn adapter tests mới xác minh: mở dữ liệu không HTTP, persisted history qua instance mới/LIFO, isolation/reset/idempotency, lỗi history/storage/abort và database mode thật không fallback. Một UI test mới xác minh nhãn demo, nơi lưu và nút restart. jsdom không xác nhận layout/touch thật.

Smoke check: `npm.cmd run demo -- --port 5174 --strictPort` khởi động Vite demo thành công, không backend hoặc .env. GET `/`, `/src/SwipeDeck.jsx`, `/src/api.js`, `/src/demo.js`, `/src/styles.css`, `/shared/profiles.js` đều 200; CSS parse thành công với PostCSS. Không chạy lại production build; `dist` cũ không đại diện chế độ demo mới. Không khởi động lại API/MongoDB vì các route/model không đổi, chỉ chuyển nguồn hồ sơ dùng chung.

### Giới hạn còn lại

- Thử browser inventory lại trong lượt này vẫn trả apps/browsers rỗng cùng native pipe và browser access host unavailable. Desktop/mobile screenshot, kiểm tra tràn/chồng thực tế, console và pointer/touch thiết bị thật: **NOT VERIFIED**.
- Atlas/URI MongoDB người dùng: **NOT VERIFIED**. Integration DB tạm đã pass ở lượt đầu, không có cấu hình DB thật được tự tạo hoặc giả lập là DB của người dùng.
- Local demo là hỗ trợ trình bày được người dùng yêu cầu; không phải bằng chứng nghiệm thu persistence MongoDB và không thay backend.

### Git

Người dùng đã ủy quyền commit trực tiếp. `bc7a5ad` lưu baseline T01–T08; `fc4ddb9` lưu demo/responsive T09–T10. Tài liệu cuối nằm trong commit `docs(hw1): finalize demo instructions and verification audit (T11-T12)`. Chỉ thay đổi/stage `lab4/hw/hw1`, không push, không bịa commit hash cho tài liệu đang viết.
