# HW1 — Project Rules

## Nguồn yêu cầu và phạm vi

Chỉ làm `lab4/hw/hw1`. Đã đọc cả 6 hình người dùng gửi:

| Hình | Phân loại |
| --- | --- |
| HOMEWORK 1 — Full-Stack Interactive Card-Swipe Deck | Yêu cầu chính HW1 |
| Slide 31 — SwipeDeck.jsx | Contract frontend HW1, dù tiêu đề ghi Homework 4 |
| Slide 32 — Modern Express + Mongoose 8 | Contract backend khớp HW1 |
| Slide 30 — PhotoGalleryLayout | Bài gallery, ngoài phạm vi |
| HOMEWORK 2 — Esports Tribunal | HW2, ngoài phạm vi; footer đánh số không nhất quán |
| Slide 33 — FairPlayAppealPortal / useAppealSlaTimer | Tribunal, ngoài phạm vi |

Source lúc bắt đầu: `lab4/hw` trống; đã tham khảo cấu trúc React/Vite và Express trong `lab4/ex/ex3`, cùng tài liệu `lab3/hw/hw3`. Source HW1 hiện nằm độc lập trong thư mục này. Không sao chép yêu cầu của các bài khác vào HW1.

## Contract bắt buộc từ hình

- Keyboard: ArrowLeft → left, ArrowRight → right, ArrowUp → up, Backspace → undo.
- Pointer events hỗ trợ chuột/touch/pen; ngưỡng ngang trong ví dụ là 50px.
- Queue các card; history là stack LIFO, undo khôi phục card theo thứ tự ngược.
- Score tính trực tiếp từ history: LIKE +10, mọi loại còn lại -5. Không lưu score riêng hoặc đồng bộ bằng effect.
- Express, Mongoose **major 8**, async/await. Thiếu `process.env.MONGODB_URI` phải báo lỗi; không hardcode credentials, không dùng `useNewUrlParser` / `useUnifiedTopology`.
- `GET /api/profiles`: `await Profile.find().lean()`; `POST /api/swipe`: tạo bản ghi, trả 201; lỗi validation trả 400 qua try/catch.

## Lựa chọn triển khai (hình không quy định)

- React + Vite, JavaScript ESM; không cần router vì HW1 chỉ có một màn hình.
- Right = LIKE; left = PASS; up = SUPER_LIKE. SUPER_LIKE nhận **-5** theo công thức `type === 'LIKE' ? 10 : -5` trong slide, không tự đổi điểm.
- Profile mẫu hư cấu, icon/gradient CSS; seed bằng lệnh riêng, không tự ghi dữ liệu mỗi lần server khởi động.
- UUID session trong localStorage phân tách lượt chơi trên một trình duyệt; đây là demo, không có authentication.
- Thêm GET `/api/swipes?sessionId=...` để reload history và DELETE `/api/swipe/:id?sessionId=...` để undo bền vững. Undo phải xóa đúng bản ghi cuối.
- Chờ server xác nhận trước khi đổi queue/history. Khóa đồng bộ bằng ref và disable controls khi request đang chạy, tránh keyboard/pointer gửi lặp.
- POST có UUID thao tác để retry khi mất phản hồi không tạo bản ghi trùng. Gặp lỗi mạng phải đồng bộ lại history trước thao tác mới.
- Giữ thứ tự profile ổn định; chỉ card đầu queue được swipe. Có trạng thái loading, empty, error/retry và hết deck.
- Pointer capture, pointercancel, bỏ qua phím khi focus trên input/button; cleanup listener/request khi unmount.
- Vite proxy `/api` về backend; URI chỉ nằm trong `.env` đã gitignore.

## Bổ sung được người dùng cho phép ngày 2026-12-05

- Có hai chế độ rõ ràng: **DEMO · Dữ liệu mẫu** và **MONGODB · API thật**, chọn bằng thanh chế độ trên giao diện.
- `npm.cmd run demo` mặc định demo; `npm.cmd run dev` mặc định database. Query `?mode=demo` hoặc `?mode=database` ghi đè mặc định và có thể chuyển ngay bằng link trên trang.
- Demo dùng hồ sơ hư cấu trong `shared/profiles.js`, chung nguồn với seed. Không cần backend, không gọi HTTP API, không ghi MongoDB.
- Demo vẫn có queue, keyboard/pointer, LIFO undo và công thức điểm của slide. History lưu trong localStorage với key `lab4-hw1-demo-history:<sessionId>`, tách biệt dữ liệu database.
- Chơi lại demo chỉ xóa history demo của phiên hiện tại; không xóa session id hoặc dữ liệu MongoDB. Chuyển chế độ không sao chép lịch sử giữa hai nơi.
- Database mode giữ nguyên backend, env guard, models, API và seed; lỗi API phải hiện lỗi/retry và link mở demo, không tự fallback rồi thông báo đã lưu MongoDB.
- Storage demo hỏng hoặc bị chặn phải báo rõ. Nếu không thể lưu session id, database mode vẫn dùng UUID tạm trong trang; reload có thể tạo phiên mới.
- Giao diện dùng font hệ thống, không tải Google Fonts để demo không phụ thuộc mạng ngoài. Chữ nội dung 13–15px, nút chính ít nhất 48px; breakpoint 1100px (tablet), 720px (mobile), 359px (màn hẹp), có reduced-motion và hướng dẫn touch.
- Thống kê dùng grid areas rõ ràng; thẻ kéo giới hạn độ dịch chuyển hiển thị, vẫn xét gesture từ khoảng cách pointer thật. Không thêm yêu cầu gallery/tribunal/routing của bài khác.

## Quy trình và kiểm chứng

Contract → test fail → implement → kiểm tra/refactor. Tạo ba tài liệu trước source. Chỉ sửa HW1. Người dùng đã cho phép commit trong lượt hoàn thiện này: tách baseline T01–T08, demo/responsive T09–T10 và tài liệu T11–T12; không push. Kết quả 12 tests và production build đã pass ở lượt trước được giữ như bằng chứng lịch sử; theo yêu cầu người dùng không lặp lại toàn bộ, chỉ chạy 5 kiểm tra liên quan tính năng mới và dev-server/CSS smoke check. Phân biệt test với mock và MongoDB thật. AI_AUDIT chỉ ghi lỗi thực sự quan sát được; không bịa bug, DevTools hoặc kết quả test. Browser không kết nối được thì ghi NOT VERIFIED và hoàn tất các phần còn lại.

## Tài liệu kỹ thuật đã đối chiếu

- https://mongoosejs.com/docs/8.x/docs/migrating_to_6.html (các connection flags cũ không còn cần thiết)
- https://expressjs.com/en/5x/guide/error-handling/ (async rejection và error middleware)
- https://react.dev/reference/react/useReducer (state transitions)
