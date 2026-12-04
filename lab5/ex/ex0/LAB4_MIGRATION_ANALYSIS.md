# Phân tích tái sử dụng Lab 4 → Lab 5 Bài 0

Ngày rà soát: 2026-12-04. Phạm vi: đọc source/config/tests của cả ba bài `lab4/ex/ex1`, `ex2`, `ex3`, tài liệu rules/WBS liên quan và bản ghi Sprint 3. Tìm tên module legacy trên source các lab trước để tránh giả định chúng tồn tại. Không đọc generated dependencies/build output như source ứng dụng; không chạy lại app, test hoặc benchmark trong lượt lập tài liệu.

## 1. Kết luận lựa chọn nền

Chọn **`lab4/ex/ex3` làm nguồn tái sử dụng chính**, chép chọn lọc vào `lab5/ex/ex0` ở lượt triển khai sau. Ex3 đã kế thừa routing/master–detail từ Ex2 và có test setup JavaScript hoàn chỉnh; Ex1 dùng TypeScript và tập trung lazy/Suspense, nên chép cả Ex1 sẽ tăng công chuyển đổi mà không giúp trực tiếp yêu cầu Bài 0.

Ex0 và `lab5/ex/ex1` trống lúc bắt đầu rà soát. Chưa có AppProvider, appReducer, EvidenceGrid, pagination hoặc ThemeToggle trong Lab 4. Vì vậy đây là dựng thêm phần evidence trên nền cũ, không phải đổi tên vài component có sẵn là xong.

## 2. Những gì source hiện tại thực sự có

| Phần | Bằng chứng trong repository | Ý nghĩa với Bài 0 |
|---|---|---|
| Lazy/Suspense | `lab4/ex/ex1/src/App.tsx`, `components/Skeleton.tsx`, `DetailPanel.css` | Học lại loading semantics/giữ hình học khi cần tải bất đồng bộ; chưa cần kéo cơ chế này vào fixture shell |
| Routing | `lab4/ex/ex2/src/App.jsx`, `layouts/PeopleLayout.jsx`; được giữ trong Ex3 | Có thể dùng lại cách ghép layout và navigation; route People không thuộc đề mới |
| FormContext | `lab4/ex/ex3/src/form/FormContext.jsx` | Một context value gom values/rules/errors/isValid/updateField; chưa tách state/actions |
| Derived validation | `src/form/validation.js`, `FormContext.jsx` | `errors` và `isValid` tính trực tiếp khi render, đã đúng tinh thần zero-effect |
| Accessible form | `src/form/InputField.jsx`, `SimpleForm.jsx` | Có useId, label, aria-invalid, aria-describedby; chỉ tái dùng nếu Bài 0 thật sự có input |
| Forum fetch | `src/hooks/useForumMessages.js`, `forum/ChannelSwitcher.jsx` | Có AbortController, stale guard, loading/error/empty; chưa có WebSocket |
| Express API | `server/app.js`, `routes/channels.js`, `data/messages.js` | Express 5 theo manifest, dữ liệu in-memory, GET/POST channel messages; chưa có Mongoose/MongoDB |
| CSS | `src/App.css` của Ex3 | Reset, flex shell, focus-visible, fluid width, media query; dùng 100vh, chưa có @container/100dvh |
| Test/config | `vite.config.js`, `src/**/*.test.jsx`, `server/tests/*.test.js` | Vitest/jsdom/RTL cho frontend, node:test cho backend; giữ frontend setup, chưa cần backend tests cho Ex0 |

Các đường dẫn `src/` và `server/` không ghi tiền tố trong bảng trên thuộc `lab4/ex/ex3/`.

Giới hạn kết luận: context value object và updateField được tạo lại trên render nên consumer đọc context có thể render khi values đổi. Chưa profile nên không khẳng định “toàn bộ subtree đã đo bị render lại”. Các test hiện có tập trung hành vi form/forum/routes, chưa đo ThemeToggle/page shift.

## 3. Ma trận giữ / sửa / thêm / để sau

| Thành phần nguồn | Quyết định | Thay đổi cần thiết, lý do |
|---|---|---|
| Ex3 `package.json`, lockfile, `vite.config.js`, `.gitignore` | Tái sử dụng có chọn lọc | Đổi tên package; giữ React/Vite/Vitest/RTL; kiểm tra lockfile; không tự nâng major. Nếu bỏ router thì cập nhật dependency/lockfile tương ứng |
| Ex3 `main.jsx` | Sửa bản sao | Giữ StrictMode/createRoot/root guard; gắn AppProvider. Giữ BrowserRouter chỉ khi quyết định dùng route |
| Ex3 `index.html` | Sửa bản sao | Title còn “Lab 4 — Exercise 1.1”; đổi sang evidence dashboard, chọn lang khớp ngôn ngữ UI |
| Ex3 `layouts/PeopleLayout.jsx` | Tái dùng cấu trúc | Giữ header/nav/main/footer, brand/focus pattern; bỏ master list People khỏi shell mới, thay bằng vùng evidence |
| Ex3 `App.jsx` | Sửa bản sao | Ghép dashboard mới; bỏ hoặc thay route demo People/Form/Forum theo contract Bài 0; không giữ route vô dụng chỉ để pass test cũ |
| Ex3 `App.css` | Tái dùng và điều chỉnh | Giữ reset/spacing/flex/fluid panels; thêm theme tokens, 100dvh, container queries, min-size 44px; bỏ CSS People/Form/Forum không dùng |
| Ex3 `FormContext.jsx` | Tận dụng cách tổ chức, thay mô hình cho global UI | Tạo AppProvider + pure reducer + hai context. Không chuyển toàn bộ name/email/validation thành global app state |
| Ex3 `validation.js` | Giữ ý tưởng derived state | Pagination tính từ clips/page/pageSize trong render tương tự errors/isValid; không cần copy validation utility nếu không có form |
| Ex3 form components | Chưa chép | Form nhập name/email và JSON inspector không phải deliverable Sprint 1 |
| Ex3 hook/forum/server | Để bài sau | Có giá trị làm nền fetch và backend, nhưng chưa cần cho evidence shell cục bộ |
| Ex3 tests | Tái dùng setup, viết lại cases đúng contract | Giữ RTL/render/cleanup patterns; thay assertion People/Lab 4, thêm reducer/pagination/theme/integration và render isolation |
| AppProvider/appReducer/ThemeToggle | Thêm mới | Source cũ không có global theme state hay reducer để sửa trực tiếp |
| EvidencePage/Grid/Card/Pagination/fixtures | Thêm mới | Chưa có pagination/evidence UI trong Lab 4; dùng props và local page state đơn giản |

Không có container cứng 800px trong CSS Lab 4 đã đọc; đang có `width: min(100%, 72rem)` và grid master–detail. Cần bổ sung cách responsive đề yêu cầu, không quy kết CSS hiện tại có lỗi 800px. JSX Lab 4 đã dùng `className`; chưa có reducer side effect hoặc theme toggle bị đảo để sửa.

## 4. Thiết kế nhỏ nhất để đáp ứng Sprint 1

### 4.1. AppProvider thay vai trò global state

- Tạo `appReducer.js` riêng để test thuần, initial state theo mẫu ảnh `{ theme: 'dark', activeTab: 'reels' }`.
- Lựa chọn action đề xuất: `TOGGLE_THEME`, `SET_ACTIVE_TAB`. Action không hợp lệ trả state cũ; payload tab/theme cần contract rõ trước khi code.
- AppProvider cấp state và dispatch qua hai context riêng. Custom hooks kiểm tra thiếu provider có thể theo pattern guard của `useFormContext` cũ.
- ThemeSync (có thể là effect nhỏ trong provider) cập nhật root dataset từ theme mới. Không đọc DOM làm nguồn state và không đặt thao tác DOM vào reducer.
- Không bắt buộc sửa FormContext của Lab 4 tại chỗ: các bài cũ là mốc tham chiếu cần giữ nguyên.

### 4.2. Cây component và ranh giới render

```text
StrictMode
└── AppProvider                       state: theme, activeTab
    └── App / DashboardShell
        ├── Header
        │   └── ThemeToggle           đọc dispatch; ở ngoài subtree sở hữu page
        └── EvidencePage              local state: page; nguồn clips
            ├── EvidenceGrid          props: clips, page, pageSize
            │   └── EvidenceCard[]    key: clip._id
            └── Pagination            phát sự kiện thay page
```

Đổi trang chỉ cập nhật EvidencePage và con. Không đưa page vào global reducer trong lựa chọn tối thiểu này: R01/R02 vẫn đạt nhờ theme/tab, R09 dễ kiểm tra hơn. Nếu sau này cần page global thì phải đánh giá lại subscription và parent renders; split context riêng lẻ không đủ bảo đảm.

### 4.3. Phân trang và dữ liệu

- Fixture tối thiểu đề xuất `{ _id, player, title, description }`, player là Himass hoặc TanVuu; schema này là lựa chọn, ảnh chỉ đòi `_id` ở list key. Chưa cần URL video thật.
- Dùng ít nhất 7 fixture với pageSize 6 để thể hiện trang 2 (lựa chọn demo, không phải số lượng giảng viên yêu cầu).
- Nguồn clips là mảng. Nếu dữ liệu được nạp/thay đổi, khởi tạo `useState([])` đúng; nếu tĩnh, import constant trực tiếp.
- Tính số trang và slice trực tiếp mỗi render; không lưu đồng thời `clips`, `visibleItems` và `totalPages` vào state.
- Xử lý dữ liệu rỗng, trang cuối thiếu card, previous/next ở biên, pageSize không hợp lệ và nguồn dữ liệu co lại. Policy đề xuất nằm trong rules; test theo policy đã chốt.

### 4.4. Responsive và theme

Giữ phần CSS tốt của Ex3, thay master–detail bằng container evidence. Khai báo containment ở wrapper và query cho grid con; viewport rộng nhưng panel hẹp cũng phải thay số cột. Dùng 100dvh cho shell, không ép mọi card cao toàn màn hình vì đó là phần reels của bài sau. Đo nút theme và pagination đủ 44×44px, kiểm tra keyboard/focus và cả hai theme.

## 5. Ranh giới các ảnh bài sau

| Ảnh | Nội dung đã đọc | Tận dụng về sau / giới hạn hiện tại |
|---|---|---|
| 1.1 | Reels 100dvh, scroll-snap y mandatory, object-fit cover; IntersectionObserver threshold 0.75, play().catch(), pause/cleanup; CSS marquee, semantic buttons thay thư viện legacy | Chưa thấy SwipeDeck trong Lab 4; không giả định đã có video UI để nâng cấp. Chưa triển khai trong Ex0 |
| 1.2 | Express 5/Mongoose 8, endorsements Number default 0 min 0, findByIdAndUpdate + `$inc`, new/runValidators | Ex3 có Express 5 theo manifest nhưng chưa có Mongoose/schema/counter; cần thêm ở bài tương ứng |
| Sprint 2 | Nối ReelCard với PATCH `/api/v2/reels/:id/endorse`, kiểm auto-pause và stress concurrent clicks | Backend channel hiện tại chưa cung cấp route này; không tạo trong Bài 0 |
| 2.1 | Realtime hook phụ thuộc roomId, cleanup unbind/unsubscribe/disconnect, env Pusher; Firebase v10+ modular auth | Tận dụng tư duy cleanup của useForumMessages; polling/fetch cũ không phải WebSocket |
| 2.2 | Message schema roomId/senderUid/senderName/role/timestamps; Change Streams insert, `_id` ổn định; env và xác minh Firebase ID token server-side | In-memory data và author do client gửi hiện tại chưa đáp ứng persistence/auth |
| 3.1 | Feature-detect navigator.modelContext, searchEvidenceClips read-only và unregister khi unmount | Chỉ ghi nhận yêu cầu ảnh; API/runtime hỗ trợ cần kiểm tài liệu chính thức khi triển khai |
| 3.2 | Human approval trước network mutation, public/llms.txt, thay styled-components/phosphor-react theo mô tả ảnh “React 9” | Không thấy hai package legacy trong Lab 4. Không tự suy diễn cần đổi React major hay cấu hình Tailwind ở Bài 0 |
| Sprint 3 | Kết hợp realtime/auth/stream/tool; DevTools WS đúng 1 connection qua 10 messages; WCAG 2.2, aria-live polite, agent approval | Là nghiệm thu tương lai, không đánh DONE bằng việc có aria-live hay effect cleanup trong source |

Các đoạn API WebMCP và tên “React 9” ở đây được ghi lại theo ảnh, chưa được xác minh như hướng dẫn kỹ thuật hiện hành. Không cài/nâng dependency theo các nhãn đó trong bước lập kế hoạch.

## 6. Thứ tự và giới hạn kiểm chứng

Triển khai theo thứ tự: nền chọn lọc → reducer/split provider/theme → evidence fixture và derived pagination → responsive integration → test/build/browser/Profiler → commits theo yêu cầu người dùng. WBS chi tiết trong `TASK_DECOMPOSITION.md`.

- Rà source xác nhận được các module và khoảng trống nêu trên; chưa có bằng chứng runtime mới.
- `lab4/ex/ex3/SPRINT3_VERIFICATION.md` ghi kết quả test/build ngày 2026-11-24, đồng thời để browser/Slow 3G chưa xác minh. Không dùng kết quả lịch sử để kết luận source hôm nay hoặc Lab 5 đã pass.
- Ex0 chưa có package/app/test nên chưa có lệnh chạy app thực tế. Các lệnh npm trong WBS là bước thực hiện tương lai sau khi scaffold.
- Kết quả của lượt này chỉ là tài liệu và phân tích; chưa thay đổi source Lab 4, chưa triển khai Ex0, chưa commit/push.
