# HW2 — AI Audit

## Phạm vi và bằng chứng ban đầu

- Tạo trước source theo yêu cầu người dùng. Đã phân biệt hình HW2 Tribunal/slide33 với swipe/gallery.
- Đề yêu cầu thêm tên `AI_FAILURE_AUDIT.md`; sẽ tạo bản architecture post-mortem liên kết tài liệu này.
- Dữ liệu vụ việc và công thức chưa được hình cung cấp: phải gắn nhãn mô phỏng, không bịa facts về tuyển thủ thật.
- Không có yêu cầu số lượng bug cụ thể trong hình; không tạo bug giả để đủ mục.
- Chưa chạy test/build/browser tại thời điểm tạo tài liệu. Sẽ bổ sung kết quả thực tế và giới hạn kiểm chứng sau implementation.

## Kết quả thực hiện — 2026-12-05, Asia/Saigon

| Hạng mục | Bằng chứng thực tế |
| --- | --- |
| Dependencies | npm install thành công: 245 packages; npm audit tại lần cài 0 vulnerabilities; lockfile riêng HW2 |
| Runtime packages | React 19.3.1, React Router 7.18.7, Express 5.3.0, Mongoose 8.24.12 |
| Tests lần cuối | `npm.cmd test`: 6 files passed, 18 tests passed |
| Test phân nhóm | 2 validation/matrix, 2 hook, 3 demo, 2 client mode, 5 UI, 4 API/MongoDB |
| Production build | `npm.cmd run build`: Vite 8.4.1 PASS, 29 modules transformed; bundle JS 285.87kB/gzip91.17kB tại lần build |
| Dev smoke check | Demo chạy 127.0.0.1:5175; 9 URL HTML/routes/modules/CSS trả 200; PostCSS parse 151 rules |
| Browser | NOT VERIFIED: native pipe unavailable (os error2), browser access host unavailable; apps/browsers rỗng |
| Database người dùng | NOT VERIFIED: chưa cấu hình URI Atlas/local của người dùng. API integration dùng MongoDB process thật tạm qua MongoMemoryServer |
| Scope/Git | Chỉ thêm `lab4/hw/hw2`; HW1 không có diff. Người dùng đã ủy quyền commit HW2 theo nhóm task; không push |

Build được chạy trước sửa nhãn aria ở sidebar; sau sửa nhãn, các UI tests và dev transform đều pass. Không lặp build chỉ vì sửa nhãn hoặc tài liệu. Không có ảnh DevTools hoặc kiểm tra layout trực quan được tạo.

Lượt chốt Git: giữ nguyên kết quả 18 tests/6 files và build PASS từ lượt triển khai; không chạy lại vì không sửa source HW2. Các mục browser/DB người dùng vẫn NOT VERIFIED. Commit chia theo contract, foundation/backend, demo/UI/SLA và verification/handover trong TASK_DECOMPOSITION.md; không push.

## Các lỗi thực tế đã quan sát và xử lý

### A01 — Test được tạo trước hook nhưng chưa có implementation

- Lần `npm test` đầu fail vì không resolve được `./useAppealSlaTimer.js`.
- Viết hook rồi tiếp tục test. Đây là red do module thiếu, không phải assertion chứng minh implementation sai.
- Shared validation/matrix tests được viết trước module nhưng lúc chạy đầu config chưa include `shared/`; đã bổ sung include. Không tuyên bố strict TDD red assertion cho phần đó.

### A02 — Test clock dùng deadline thay đổi theo mỗi render

- Quan sát: test mong syncStatus `error` nhưng nhận `synced` sau mock rejection đầu.
- Nguyên nhân: callback renderHook truyền `Date.now() - 1000` trực tiếp; mỗi render có target mới khiến effect đồng bộ lại, tiêu thụ mock success lần sau.
- Sửa: tính `const deadline` một lần ngoài render callback. Test hiện xác minh error, retry thành công, remaining không âm.
- Phân loại: lỗi thiết kế test do AI, không phải bằng chứng timer thực tế đếm sai.

### A03 — Bộ chọn link phụ thuộc khoảng trắng của accessible name

- Quan sát: 2 UI tests không tìm thấy `/TV TanVuu/`; tree trả `TVTanVuuSIM-TAN-002↗` từ các span liền nhau.
- Sửa: sidebar link có aria-label rõ `Mở hồ sơ Himass` / `Mở hồ sơ TanVuu`; test chọn label chính xác. Route isolation và receipt navigation hiện pass.
- Không bịa lỗi routing: trước sửa, bằng chứng chỉ cho thấy selector/name không khớp.

### A04 — Encoding khi pipe Python qua Windows PowerShell

- Khi thêm aria-label bằng script chứa tiếng Việt qua pipe, tree thực tế hiển thị `M? h? s? TanVuu`; regex mới cũng chứa `?` nên query sai.
- Sửa nhãn source bằng Unicode escape ASCII trong script; sửa test bằng apply_patch giữ UTF-8. UI test chạy lại 4/4 pass; bộ cuối gồm test expired thêm mới đạt 18/18.
- Phân loại: lỗi thao tác công cụ có ảnh hưởng nhãn accessibility, đã sửa; không phải lỗi trình duyệt thật đã tái hiện.

## Các rủi ro đã xử lý bằng thiết kế và test

- Đếm tick/throttling → timestamp tuyệt đối, server midpoint offset, visible resync và cleanup; fake timers xác minh system clock jump.
- Double submit/mất phản hồi → ref lock, UUID idempotency, unique session/player index, buộc reload sau lỗi chưa rõ trạng thái; test xác minh receipt vẫn tìm lại được sau mô phỏng mất phản hồi.
- Client giả đồng hồ → deadline quyết định lại ở server, API trả410 khi hết hạn; UI cũng khóa nút khi clock chưa sync/expired.
- Rò draft qua route → component keyed theo playerId; provider remount; test xác minh draft không sang TanVuu.
- Derived matrix bị cũ/mutating → useMemo từ dossier, computeMatrix thuần, test không mutate và xử lý reference0.
- Lẫn demo với database → namespace riêng, mode banner, client mode tests xác minh không fallback khi API lỗi.

Đây là phòng ngừa có test/static evidence, không phải tuyên bố từng gặp tất cả lỗi trên browser thật. Phân tích kiến trúc, giới hạn và acceptance matrix theo đề nằm trong [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md).
