# HW3 — Task Decomposition

| ID | Công việc / acceptance | Trạng thái |
| --- | --- | --- |
| T01 | Đọc hình slide30, giới hạn HW3; tạo ba tài liệu trước code | DONE |
| T02 | Tests URL/query selection và dialog lifecycle/focus/history | DONE — test viết trước layout, red do thiếu module |
| T03 | Dữ liệu ảnh local và attribution, dependencies/config riêng | DONE — 8 JPEG local, metadata và PHOTO_CREDITS |
| T04 | Gallery responsive, category/search/empty/error states | DONE về source; layout browser chưa xác minh |
| T05 | Native dialog derive từ photoId; direct-link, Back/Forward và close sync URL | DONE — UI tests PASS |
| T06 | Focus ban đầu, return focus, Escape/backdrop, previous/next | DONE về source và lifecycle test; native trap chưa xác minh |
| T07 | Test tự động, production build và smoke assets | DONE — 11 tests/2 files PASS; build PASS; 14 URL200; 8 assets khớp bytes |
| T08 | Browser desktop/mobile, native focus trap/top layer và console | NOT VERIFIED — browser host/native pipe unavailable |
| T09 | README lệnh demo, audit bằng chứng và trạng thái cuối | DONE |

Slide chưa cung cấp checklist HW3 khác ngoài contract gallery. Các tiện ích bổ sung và semantics history nằm trong PROJECT_RULES.md. Không sửa HW1/HW2. Người dùng đã ủy quyền commit riêng HW3 theo nhóm task; không push. Giữ kết quả kiểm chứng đã có, không chạy lại tests/build khi chỉ cập nhật tài liệu và chia commit.

## Bằng chứng và giới hạn

- `npm.cmd test`: 9 UI/lifecycle +2 query/filter tests PASS. Polyfill dialog trong jsdom không chứng minh native focus trap hoặc WCAG toàn diện.
- `npm.cmd run build`: Vite8.4.1 PASS, 26 modules; ảnh local được copy đầy đủ vào dist.
- `npm.cmd run demo -- --strictPort`: server chạy tại `http://127.0.0.1:5176/`.
- GET14 URL đều200, JPEG headers hợp lệ; kích thước bytes8 assets khớp metadata ở cả public và dist; CSS parse120 rules.
- Browser inventory apps/browsers rỗng, native pipe/browser access host unavailable. Không dừng ở tài liệu; toàn bộ source và phần kiểm chứng còn lại đã hoàn thành.
- HW2 đã commit `996b629`, `d14d4c2`, `7f9a01c`, `924ebd5` trước khi làm HW3, không push. Không có diff HW1/HW2 trong giai đoạn HW3.

Implementation và tài liệu đã hoàn thành theo hình hiện có. Nghiệm thu trực quan/native-browser còn NOT VERIFIED.

## Nhóm commit bàn giao

| Task | Commit subject |
| --- | --- |
| T01–T02: contract và kế hoạch | docs(hw3): define gallery contracts and task scope |
| T03: dependencies và dữ liệu ảnh | feat(hw3): add local photo collection and attribution |
| T04–T06: gallery và native dialog | feat(hw3): implement URL-driven native photo viewer |
| T07–T09: tests và tài liệu nghiệm thu | test(hw3): record gallery verification and delivery audit |

Tra hash bằng `git log --oneline -- lab4/hw/hw3`. Commit chỉ chứa HW3; không push.
