# Lab 4 · HW4 — Project Rules / Interpretation

## 1. Cách hiểu bộ hình, không tự bổ sung đề

Đã đọc lại cả6 hình người dùng gửi và đối chiếu source HW1/HW2/HW3 hiện có.

| Hình | Nội dung thực tế | Cách đáp ứng HW4 |
| --- | --- | --- |
| HOMEWORK1 — Interactive Card-Swipe Deck | Keyboard/pointer, LIFO, asymmetric derived score, Express/Mongoose8 | Nội dung đã triển khai ở HW1, là cơ sở đối chiếu slide31–32 |
| Slide31 — Homework4 Frontend / SwipeDeck.jsx | ArrowLeft/Right/Up, Backspace, pointer dx50px, stack, LIKE+10/else−5 | Tái sử dụng snapshot source HW1 trong HW4, không viết bài khác |
| Slide32 — Homework4 Backend | process.env.MONGODB_URI guard, Mongoose8 không deprecated flags, GET profiles lean, POST swipe201/400 | Tái sử dụng API/models HW1, chạy dưới server HW4 riêng |
| HOMEWORK2 — Esports Fair-Play Tribunal | Dynamic dossiers, Context form/realtime validation, absolute SLA, audit | Đã triển khai ở HW2; form/API giữ lại để trình bày slide33, không gọi là yêu cầu mới của HW4 |
| Slide33 — Homework4 / FairPlayAppealPortal & useAppealSlaTimer | Himass/TanVuu routes, derived matrix useMemo, visible resync với absolute clock | Tái sử dụng snapshot HW2, cùng app HW4 nhưng cô lập module và storage |
| Slide30 — Homework3 Gallery / dialog | URL photoId và native dialog | Ngoài HW4; không thêm gallery vào HW4 |

**Kết luận:** Bộ hình không cung cấp checklist độc lập khác cho HW4. Tên Homework4 ở slide31–33 trùng chức năng HW1/HW2. Theo yêu cầu người dùng, HW4 là bản chạy độc lập bao phủ chính các code contracts đó, kèm traceability/provenance và kiểm tra tích hợp. Không suy diễn thêm login, upload, adjudication, gallery, AI agent hoặc dịch vụ thứ ba.

## 2. Những gì source cũ đã có / phần cần làm tại HW4

- HW1 có đầy đủ keyboard/pointer, FIFO deck/LIFO undo, derived score, API persistence/idempotency, local demo.
- HW2 có Himass/TanVuu dynamic route, useMemo matrix, Context form, deadline server, absolute-clock hook/visible resync/cleanup và local demo.
- Cần materialize bản sao source trong HW4, sửa import nội bộ, đổi storage/session namespaces, DB/cổng và nhãn HW4; gộp API ở đúng các endpoint cũ; tích hợp routing và cô lập CSS; kiểm tra lại bản HW4 sau tích hợp.
- Không import runtime từ `../hw1`/`../hw2`, không link node_modules của bài cũ, không chỉnh source/tài liệu ba bài trước sau khi HW3 đã commit.

## 3. Contract cần giữ nguyên

- Swipe: Left→PASS, Right→LIKE, Up→SUPER_LIKE; Backspace undo; ngưỡng ngang >50px; keyboard và pointer/button dùng cùng thao tác. SUPER_LIKE là lựa chọn tên từ HW1 và vẫn −5 theo công thức slide (chỉ LIKE+10).
- History là LIFO, phục hồi card, score derive trực tiếp từ history. Không score state/effect riêng.
- `GET /api/profiles` async `.find().lean()`, `POST /api/swipe` await create,201 khi mới,400 validation qua try/catch. Giữ các API history/undo bổ sung của HW1 và idempotency200/409.
- Guard MONGODB_URI ở backend, dùng Mongoose major8, không useNewUrlParser/useUnifiedTopology.
- `/dossier/himass`, `/dossier/tanvuu` qua dynamic route; matrix compute trong useMemo từ dossier; không lưu matrix state.
- useAppealSlaTimer: max(0, deadline − (Date.now()+offset)); midpoint server clock delta; mount/visible resync; cleanup interval/listener/request. Không decrement tick.
- Form/appeal API và công thức/fixtures giữ nguyên lựa chọn minh họa HW2, không tuyên bố đây là yêu cầu chi tiết thêm trên slide33. Mọi dữ liệu vụ việc đều mô phỏng, không phải sự kiện/án phạt thật.

## 4. Lựa chọn tích hợp

- Một React/Vite app: `/swipe` cho slide31–32; `/dossier/:playerID` cho slide33; `/` chuyển tới swipe. Thanh điều hướng hai phần chỉ để demo các contract.
- Hai CSS snapshots được prefix theo `.hw4-swipe` / `.hw4-appeals` để không ghi đè globals của nhau; shell có stylesheet riêng.
- Một Express server cổng3004, frontend5177, DB mẫu `lab4_hw4`. Root app dispatch các endpoint swipe tới module swipe, còn lại tới module appeals, giữ parser/error handling riêng.
- Demo chạy không backend/URI, dữ liệu local riêng của HW4; mode đổi bằng link/query giữ pathname. Không tự fallback demo khi API mode lỗi.
- Namespace `lab4-hw4-swipe-*` và `lab4-hw4-appeals-*`; reset chỉ tác động module demo tương ứng, không xóa các bài cũ hoặc DB.
- Copy fixtures/models/validators/tests có provenance từ snapshot hiện có; không thêm auth/upload/external services. Seed profiles và dossiers chung DB mới, giữ swipes/appeals/deadline đã có khi seed lại.

## 5. Quy trình/kiểm chứng/Git

Tạo TASK_DECOMPOSITION, PROJECT_RULES, AI_AUDIT trước source HW4. Tái sử dụng code đã có thì không giả red phase; chạy lại regression trong HW4 vì đã đổi imports/routes/storage/server composition, không chạy lại bài cũ. Bổ sung integration tests cho cả hai nhánh cùng app/API, namespace và CSS isolation.

Ghi PASS chỉ cho checks thực chạy. Browser unavailable thì ghi NOT VERIFIED cho responsive, native keyboard/pointer/touch, tab visibility và console; không dùng jsdom để nhận là browser thật. Người dùng đã cho phép commit HW4 theo nhóm task; chỉ stage HW4, không push. HW3 được commit riêng trước HW4; giữ nguyên HW1/HW2/HW3.
