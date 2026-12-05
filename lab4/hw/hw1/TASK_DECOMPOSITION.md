# HW1 — Task Decomposition

| ID | Công việc / acceptance | Trạng thái |
| --- | --- | --- |
| T01 | Đọc 6 hình, source hiện có; phân loại HW1, tạo đủ 3 tài liệu trước code | DONE |
| T02 | Test queue, LIFO undo, điểm bất đối xứng và input | DONE; xem giới hạn red phase trong audit |
| T03 | React swipe deck responsive, keyboard/pointer, derived metrics | DONE; layout browser chưa xác minh |
| T04 | Express + Mongoose 8, env guard, models, seed, GET/POST | DONE |
| T05 | Persistence reload, undo server, validation, request locking/retry | DONE |
| T06 | Chạy frontend/API tests, production build; ghi bằng chứng | DONE |
| T07a | MongoDB integration trên DB tạm thật | DONE |
| T07b | Browser desktop/mobile, chuột/touch thật, console | NOT VERIFIED — browser host/native pipe unavailable |
| T08 | README chạy bài, cập nhật audit và WBS trung thực | DONE |

Thứ tự dự kiến: T01 → T02 (fail trước implementation) → T03–T05 → T06–T08. Đã tạo test trước module logic; lần chạy đầu bị chặn bởi thiếu dependency (không phải red assertion). Yêu cầu và các lựa chọn riêng nằm trong PROJECT_RULES.md.

Implementation hoàn tất trong HW1. Test tự động và build đã pass; nghiệm thu browser còn mở, không đánh dấu toàn bộ acceptance DONE.
