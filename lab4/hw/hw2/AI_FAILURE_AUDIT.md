# HW2 — Architecture Post-Mortem / AI Failure Audit

Tên file theo yêu cầu trên hình HOMEWORK 2. [AI_AUDIT.md](AI_AUDIT.md) là nhật ký bằng chứng lỗi/test cụ thể; file này phân tích kiến trúc cuối và giới hạn. Không đặt ra chỉ tiêu bug hoặc giả ảnh DevTools.

## 1. Phân tích kiến trúc đã triển khai

| Lớp | Trách nhiệm / source |
| --- | --- |
| Routing/layout | FairPlayAppealPortal, route `/dossier/:playerID`, menu Himass/TanVuu, mode banner, fallback route |
| Dossier view | Load dossier/appeals bằng AbortSignal; loading/error/404; derive matrix bằng useMemo; receipt lấy từ history |
| Context form | AppealProvider giữ values/touched/result, derive errors; Field dùng context, label và aria-invalid; shared validation chạy client/server |
| SLA hook | Timestamp tuyệt đối + server offset, visible resync, tick250ms, cleanup/abort, không có decrement counter |
| API adapter | Database mode gọi fetch `/api`; demo dùng localStorage cùng shape dữ liệu. Chuyển mode reload trang |
| Shared domain | Fixture hoàn toàn hư cấu, normalize/validate, matrix formula; seed và demo cùng nguồn dữ liệu |
| Backend | Express async routes, Mongoose schemas/indexes, server deadline, idempotency, safe error responses |
| Persistence | MongoDB cho API mode; local namespace riêng cho demo; session UUID chỉ phân tách lượt thử nghiệm |

Luồng gửi: người dùng nhập → Context derive validation → clock gate + ref lock → adapter → server/demo validate → kiểm tra dossier/deadline/duplicate → lưu → biên nhận RECEIVED. Nếu mất phản hồi, client buộc tải lại đơn trước khi gửi tiếp để tránh phỏng đoán đã lưu hay chưa.

## 2. Cách đọc contract khi slide đánh số không nhất quán

Đề HOMEWORK 2 có footer Homework03; slide33 ghi Homework4 nhưng nội dung FairPlayAppealPortal, Himass/TanVuu và SLA khớp Tribunal. Đã chọn theo nội dung. SwipeDeck/slides31–32 và PhotoGallery/slide30 thuộc bài khác. Không lấy POST swipe, undo stack hoặc gallery modal để làm HW2.

Các chi tiết không được hình cung cấp (sanction days, evidence, deadline duration, API schema, validation lengths, công thức ratio) được ghi rõ là lựa chọn demo trong PROJECT_RULES. Tên tuyển thủ giữ theo đề; không suy diễn hành vi hay kết luận có thật.

## 3. State và effects

- Source state: dossier/appeals đọc từ nguồn, form values/touched, trạng thái request/receipt, clock sample. Không lưu matrix/errors/isValid như các bản sao cần effect đồng bộ.
- useMemo chỉ tính matrix từ dossier; timer rerender không thay dữ liệu dossier hoặc nội dung form.
- Route key ngăn draft/result của player cũ lẫn player mới. Cleanup abort load/submit/clock request trước unmount; response cũ bị bỏ qua.
- SLA dùng `Date.now() + offset`, không số tick. Tab bị throttle sẽ không làm tích lũy sai số do bỏ tick; khi visible vẫn resync để sửa clock delta.
- HTTP midpoint chỉ là ước lượng, chịu latency bất đối xứng/clock jumps. Không khẳng định sai số tuyệt đối bằng0; deadline server có quyền quyết định cuối.

## 4. Data integrity và concurrency

- Server không tin client deadline hoặc validity; chỉ whitelist normalized form fields.
- Unique `(sessionId, playerId)` chặn đơn trùng, kể cả concurrent requests. `_id` UUID cho exact retry; cùng id khác payload trả409.
- Một POST mới sau hạn trả410. Exact retry của bản ghi đã lưu trả200, kể cả cửa sổ đã đóng, vì không tạo đơn mới.
- Nếu hai request cùng id chạy đồng thời trước khi record tồn tại, unique index có thể làm request thứ hai trả409; client tải lại history để xác minh. Không có double record.
- URL evidence được kiểm tra HTTPS/no credentials và chỉ lưu text; server không fetch link. Không có upload/storage ngoài, tránh giả vờ có dịch vụ chưa triển khai.

## 5. Failure modes có bằng chứng

Xem A01–A04 trong AI_AUDIT: missing module ở red phase, unstable deadline trong test, accessible-name selector mismatch và PowerShell encoding làm sai nhãn aria. Các lỗi này đã được sửa và kiểm tra lại. Không biến test harness failures thành cáo buộc backend hoặc timer đã sai trong browser.

Những risk được xử lý nhưng chưa từng quan sát như bug runtime: countdown decrement drift, stale derived matrix, double submit, draft leak, silent demo fallback. Test xác minh cơ chế phòng ngừa, không phải bằng chứng chúng từng xảy ra.

## 6. Verification matrix

| Acceptance | Bằng chứng | Trạng thái |
| --- | --- | --- |
| Dynamic Himass/TanVuu routing + isolation | MemoryRouter/jsdom test | PASS tự động |
| Context và realtime validation | UI tests + shared contract test | PASS tự động |
| Derived matrix thuần | Shared test, source useMemo | PASS tự động |
| Absolute clock/delta/visibility/cleanup | renderHook + fake timers + visibility event | PASS tự động |
| Lưu đơn/retry/deadline/concurrency | Supertest + Mongoose + MongoDB process tạm thật | PASS tự động |
| Local demo/deadline anchors/isolation/reset | Demo/client adapter tests | PASS tự động |
| Production build | Vite build hoàn tất | PASS |
| Responsive desktop/mobile, thật sự đổi tab, keyboard/touch/console | Browser host/native pipe không dùng được | NOT VERIFIED |
| DB/Atlas người dùng cấu hình | Chưa có URI người dùng | NOT VERIFIED |

## 7. Giới hạn có chủ đích

- Không authentication/authorization: session UUID có thể bị người khác biết và sử dụng nếu triển khai công khai. Đây là demo học tập, không phải cổng thật tiếp nhận đơn nhạy cảm.
- Không có adjudication engine, dashboard reviewer, email, file upload, phân quyền tuyển thủ hoặc tích hợp giải đấu; hình không yêu cầu và không có dịch vụ thật được cung cấp.
- LocalStorage không phải kho bền vững đa thiết bị. Xóa storage làm mất demo/session; reset demo ảnh hưởng toàn bộ dữ liệu demo HW2 trong browser này, không ảnh hưởng HW1/DB.
- Seed giữ deadline, không reset qua reload/seed lại. Thử nghiệm SLA mới cần namespace demo mới (nút reset) hoặc DB thử nghiệm mới/cập nhật có chủ đích.
- Source có responsive breakpoints và local table scroll nhưng chưa có chứng cứ trực quan. Không đánh dấu nghiệm thu browser DONE.

## 8. Kết luận nghiệm thu

Các yêu cầu source trong đề/slide33 đã triển khai và kiểm tra tự động; 18 tests pass, build pass. Phần browser/DB người dùng chưa xác minh đã được ghi rõ và không cản mở demo độc lập. Hướng dẫn chạy frontend/backend/demo có trong README. HW1 giữ nguyên; người dùng đã ủy quyền commit riêng HW2 theo nhóm task, không push.
