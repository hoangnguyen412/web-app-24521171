# HW4 — AI Audit

## Trước implementation

- Đọc lại6 hình và source HW1/HW2. Slide31–33 mang tên Homework4 nhưng trùng swipe/tribunal đã làm; cách hiểu cụ thể nằm trong PROJECT_RULES, không tự thêm đề mới.
- Tạo3 tài liệu trước source HW4. Chưa chạy test/build/browser HW4 tại thời điểm này.
- Dự kiến tái sử dụng snapshot nội bộ HW1/HW2, giữ nguyên bài cũ, đổi namespaces, compose API/routes và cô lập CSS. Không giả định checks cũ là bằng chứng bản tích hợp đã pass.
- Giữ phân biệt fixture mô phỏng với dữ liệu thật; không bịa case facts, bugs, DevTools hoặc commit hashes.
- Sẽ ghi nguồn tái sử dụng, lỗi tích hợp thực tế, kết quả automated/DB và giới hạn browser. Commit HW4 được người dùng cho phép, không push.

## 1. Interpretation và traceability

Đây là lựa chọn đóng gói theo yêu cầu người dùng, không phải suy diễn có một đề HW4 mới: slide31–32 trùng HW1; slide33 trùng HW2; slide30 thuộc HW3 và không được đưa vào bản HW4. Xem PROJECT_RULES và REUSE_MAP cho đối chiếu từng hình/từng contract/source.

HW4 lưu snapshot source độc lập của hai bài cũ, gộp routing/API, đổi namespace/DB/cổng và prefix CSS. Không import runtime xuyên thư mục bài, không sửa file ba bài trước. Các rules form, fixtures, deadline duration và formula matrix vẫn là lựa chọn demo đã có, không gọi là chi tiết bắt buộc mới trên slide33.

## 2. Kết quả thực tế — 2026-12-05, Asia/Saigon

| Hạng mục | Kết quả |
| --- | --- |
| Dependencies | npm install:245 packages added,246 audited;0 vulnerabilities tại lần cài; lockfile riêng |
| Versions | React19.3.1, Router7.18.7, Express5.3.0, Mongoose8.24.12, Vite8.4.1, Vitest4.1.12, PostCSS8.5.34 |
| Tests cuối | `npm.cmd test`: 13 files passed,39 tests passed |
| Phân nhóm | 27 frontend/logic/shared regression +8 API regression +2 SPA/namespace +1 CSS isolation +1 combined API/DB |
| Build | `npm.cmd run build`: PASS,38 modules; JS302.14kB/gzip95.72kB; CSS29.68kB/gzip6.77kB |
| Frontend smoke | Demo5177;11 URL root/swipe/dossiers/modules/CSS đều200 |
| Entry points backend | Spawn `server/seed.js` và `server/index.js` thật với DB/port tạm; seed5 profiles/2 dossiers, GET200 cho profiles/dossiers/time, POST201 cho swipe/appeals |
| Database | Tests/smoke dùng MongoDB process tạm thật, không dùng `.env` hoặc DB người dùng; process do smoke tạo đã dừng và DB tạm đã dọn |
| Browser | NOT VERIFIED: native pipe unavailable os error2, browser access host unavailable, apps/browsers rỗng |
| Atlas/DB người dùng | NOT VERIFIED — chưa cấu hình URI dịch vụ của người dùng |

Không chạy lại test/build HW1–3. Checks HW4 cần chạy vì bản sao đã đổi paths/namespace, composition và CSS. Không giả TDD red cho code tái sử dụng.

## 3. Lỗi tích hợp thực tế đã quan sát

### A01 — Hai import shared chưa sửa sau khi chuyển server module

- Lần chạy test HW4 đầu: 10 files/30 tests frontend/logic/style pass,3 server suites không load được.
- Lỗi: `Cannot find module '../shared/contracts.js'` từ `server/appeals/models.js`; app module cũng giữ đường cũ.
- Nguyên nhân: chép server files xuống thêm một cấp thư mục nhưng chưa cập nhật imports.
- Sửa cả models/app sang `../../shared/appeals/contracts.js`. Bộ đầy đủ chạy lại đạt39/39; actual startup/seed/HTTP sau đó pass.
- Đây là lỗi integration trong HW4 do AI thao tác, không phải lỗi đã chứng minh của HW2 gốc. Không sửa HW2 để xử lý.

## 4. Static review và biện pháp phòng ngừa

- CSS gốc dùng :root/body/main/footer/buttons. Đã prefix AST tất cả selectors theo wrapper tương ứng trước build; test khẳng định mọi selector của hai module bắt đầu đúng namespace. Đây là phòng ngừa xung đột, không phải browser visual proof.
- Regex UUID gốc swipe có thể ép array thành string khi test regex. Bản HW4 thêm `typeof value === 'string'` và regression payload array phải400; không tuyên bố từng quan sát array gây lỗi runtime trong HW1.
- Namespace session/demo được đổi trong code và tests, không chỉ thay nhãn. Integration đi từ swipe→appeal→swipe và giữ history, không HTTP, giữ nguyên sentinel keys HW1/HW2.
- Backend root chỉ dispatch route group, không để fallback404 của module swipe chặn appeal routes. Combined test cùng session có cả swipe/appeal trong hai collections của một DB.
- Root wildcard route cho FairPlay giữ matching của Routes con; deep route TanVuu có integration test và HTTP source smoke. Không tự thêm nested route feature ngoài contract.
- Existing ref locks, idempotency, LIFO server undo, Context validation, server deadline và clock cleanup được giữ từ snapshots và test lại trong HW4.

Các mục này là phòng ngừa hoặc review, không phải danh sách bug giả. A01 là lỗi thực sự thấy trong log test.

## 5. Giới hạn kiểm chứng

39 tests chạy trên jsdom hoặc Supertest/Mongoose/MongoMemoryServer. Test API không chứng minh Atlas của người dùng hoạt động; HTTP smoke chỉ chứng minh actual entrypoints trên DB tạm. Test visibility dùng fake clock/event không thay thật sự background/resume tab. Midpoint clock offset vẫn chịu latency/clock jumps; server quyết định deadline.

Browser inventory đã thử lại nhưng không có surface dùng được. Chưa xác minh screenshot responsive, CSS visual isolation, focus/input chuột/phím/touch thật, tab visibility thật hoặc console browser. Ghi NOT VERIFIED, không dừng các phần còn lại theo chỉ dẫn người dùng.

## 6. Git và bàn giao

- HW3 chốt riêng: `a670db7` contract, `f917ef6` ảnh/dependencies, `5d315e2` gallery/native dialog, `b64e4b9` tests/audit; không chạy lại checks HW3 chỉ vì chia commit, không push.
- HW4: `dcdf62e` interpretation, `69cc24a` data/backend, `eaa9c97` app/modules; commit cuối subject `test(hw4): verify integrated contracts and record delivery` chứa tests/README/audit/WBS cuối. Không bịa hash cho commit đang tạo.
- Chỉ stage HW4 trong các commit HW4; giữ nguyên HW1/HW2/HW3. README có lệnh demo/frontend/backend/seed, provenance và các giới hạn. Không push.
