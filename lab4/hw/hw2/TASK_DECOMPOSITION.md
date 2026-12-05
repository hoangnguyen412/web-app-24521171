# HW2 — Task Decomposition

| ID | Công việc / tiêu chí | Trạng thái |
| --- | --- | --- |
| T01 | Đọc 6 hình, source tham khảo; phân loại HW2, tạo ba tài liệu trước code | DONE |
| T02 | Contract tests validation/matrix/timer trước implementation | DONE; red do thiếu module, giới hạn TDD trong audit |
| T03 | Shared fictional dossiers, công thức matrix và validation | DONE |
| T04 | Express/Mongoose models, seed, clock/dossiers/appeals API, deadline/idempotency | DONE |
| T05 | Demo độc lập, history/deadlines local, mode rõ ràng, reset | DONE |
| T06 | Dynamic routes Himass/TanVuu, loading/error/not-found, derived matrix | DONE |
| T07 | Context form realtime validation, submit lock, status persisted, route isolation | DONE |
| T08 | Absolute SLA hook, server offset, visible resync, cleanup và expired state | DONE |
| T09 | Responsive dashboard, keyboard/accessibility, nhãn dữ liệu mô phỏng | DONE về source; browser chưa kiểm tra |
| T10a | Test logic/UI/hooks/demo/API với MongoDB tạm thật và build | DONE — 18 tests/6 files PASS; build PASS |
| T10b | Browser desktop/mobile, thao tác tab/keyboard/touch, console | NOT VERIFIED — browser host/native pipe unavailable |
| T10c | MongoDB/Atlas thật do người dùng cấu hình | NOT VERIFIED — chưa cấu hình URI; không nhầm với DB integration tạm |
| T11 | README frontend/backend/demo, AI_AUDIT và AI_FAILURE_AUDIT, ghi verification limits | DONE |

Không sửa HW1. Người dùng đã yêu cầu commit riêng HW2 theo nhóm task trong lượt bàn giao này; không push. Không chạy lại test/build đã pass vì chỉ cập nhật tài liệu và chia commit. Công thức, data và API contract bổ sung nằm trong PROJECT_RULES.md.

## Bằng chứng bàn giao

- Demo dev: `npm.cmd run demo -- --strictPort` tại `http://127.0.0.1:5175/`.
- Lần kiểm tra cuối: 18 tests PASS, gồm 2 shared, 2 hook, 3 demo, 2 client mode, 5 UI, 4 API/MongoDB; UI rerun để sửa các lỗi được ghi A02–A04.
- Production build PASS trước sửa nhãn aria; sau sửa nhãn UI tests và dev transforms PASS, không lặp build cho thay đổi nhãn/tài liệu.
- Smoke HTTP: 9 URL HTML/dossier routes/modules/CSS đều200; PostCSS parse151 rules. Không phải browser rendering.
- Source và dependencies riêng HW2; trước khi commit Git status chỉ có thư mục HW2 mới, HW1 không có diff.
- Toàn bộ implementation và tài liệu đã hoàn thành; acceptance trực quan/DB người dùng còn NOT VERIFIED, không đánh dấu sai thành đã nghiệm thu.

## Nhóm commit được ủy quyền

| Nhóm | Task | Commit subject |
| --- | --- | --- |
| Contract/tài liệu trước source | T01–T02 | docs(hw2): define tribunal scope and task contracts |
| Foundation/backend | T03–T04 | feat(hw2): add dossier data and MongoDB appeal API |
| Demo/UI/SLA | T05–T09 | feat(hw2): build routed appeal portal with demo and SLA |
| Verification/handover | T10–T11 | test(hw2): record passing checks and delivery audit |

Tra hash thật bằng `git log --oneline -- lab4/hw/hw2`. Không ghi hash dự đoán; không commit source/tài liệu HW1 hoặc HW3 cùng nhóm này.
