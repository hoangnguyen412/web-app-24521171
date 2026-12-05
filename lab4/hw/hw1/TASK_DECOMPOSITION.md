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
| T09 | Chế độ demo độc lập, dùng chung hồ sơ mẫu; history local riêng, undo/reset và giữ API thật | DONE — 4 adapter tests mới PASS |
| T10 | Chỉnh responsive, chữ/nút, mode banner, trạng thái lưu và chuyển chế độ | DONE về source — 1 UI test mới PASS; browser vẫn NOT VERIFIED |
| T11 | Rà lại yêu cầu trong hình, cập nhật đủ 4 tài liệu, lệnh frontend/backend | DONE |
| T12 | Commit theo phạm vi task; kiểm tra diff/staging chỉ HW1 | DONE — xem commit mapping bên dưới |

Thứ tự dự kiến: T01 → T02 (fail trước implementation) → T03–T05 → T06–T08. Đã tạo test trước module logic; lần chạy đầu bị chặn bởi thiếu dependency (không phải red assertion). Yêu cầu và các lựa chọn riêng nằm trong PROJECT_RULES.md.

## Lượt hoàn thiện theo yêu cầu người dùng

- Đọc lại source và ba hình liên quan (đề HW1, slide 31, slide 32): đã có keyboard/pointer, LIFO, derived score, Express/Mongoose 8 và async GET/POST. Không bổ sung tính năng của gallery/tribunal.
- Yêu cầu mới cho phép demo không cần MongoDB: bổ sung T09–T10; database mode không đổi thành mock.
- Không chạy lại toàn bộ test hoặc build đã pass. Chỉ chạy 5 test mới qua bộ lọc tên: 5 PASS, 5 test cũ trong file UI được SKIPPED bởi bộ lọc; không phải test fail.
- Dev demo đã chạy trên `http://127.0.0.1:5174/`; GET HTML và 5 module/CSS đều 200, CSS parse thành công. Đây là smoke check, không phải browser rendering.
- Browser inventory thử lại vẫn apps/browsers rỗng, native pipe/browser access host unavailable. T07b giữ NOT VERIFIED. Atlas/URI của người dùng chưa cấu hình nên chưa kiểm tra.
- Implementation và tài liệu hoàn tất; acceptance trực quan/thiết bị thật còn chưa xác minh, theo chỉ dẫn người dùng tiếp tục hoàn thiện và ghi rõ giới hạn.

## Commit mapping

| Phạm vi | Commit |
| --- | --- |
| T01–T08: baseline source, tests, tài liệu từ lượt triển khai đầu | `bc7a5ad` — feat(hw1): implement persistent full-stack swipe deck |
| T09–T10: demo và responsive | `fc4ddb9` — feat(hw1): add standalone demo and responsive presentation (T09-T10) |
| T11–T12: tài liệu nghiệm thu và hướng dẫn chạy cuối | `docs(hw1): finalize demo instructions and verification audit (T11-T12)` |

Commit trên branch hiện tại `main`, chỉ stage `lab4/hw/hw1`, không push. Tên commit trong bảng có thể tra trực tiếp bằng `git log --oneline -- lab4/hw/hw1`.
