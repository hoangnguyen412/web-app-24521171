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

Source hiện tại: `lab4/hw` trống; đã tham khảo cấu trúc React/Vite và Express trong `lab4/ex/ex3`, cùng tài liệu `lab3/hw/hw3`. Không sao chép yêu cầu của các bài này vào HW1.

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

## Quy trình và kiểm chứng

Contract → test fail → implement → kiểm tra/refactor. Tạo ba tài liệu trước source. Chỉ sửa HW1, không commit/push khi chưa được yêu cầu. Test queue/LIFO/score, keyboard/pointer, API validation/persistence/undo; build production. Phân biệt test với mock và MongoDB thật. AI_AUDIT chỉ ghi lỗi thực sự quan sát được; không bịa bug, DevTools hoặc kết quả test. Tiêu chí browser/MongoDB chưa chạy phải ghi NOT VERIFIED.

## Tài liệu kỹ thuật đã đối chiếu

- https://mongoosejs.com/docs/8.x/docs/migrating_to_6.html (các connection flags cũ không còn cần thiết)
- https://expressjs.com/en/5x/guide/error-handling/ (async rejection và error middleware)
- https://react.dev/reference/react/useReducer (state transitions)
