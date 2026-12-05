# Lab 4 · HW2 — FairPlay Appeal Tribunal

Full-stack portal theo hình **HOMEWORK 2** và contract **slide 33**. Có dynamic dossier routes Himass/TanVuu, form dùng Context với realtime validation, ma trận derived qua useMemo và absolute-clock SLA hook.

**Mọi tình huống, tài liệu, mức phạt và mốc thời gian là mô phỏng học tập. Không khẳng định vi phạm, phán quyết hoặc phát ngôn thật của tuyển thủ. Không gửi đơn tới tổ chức giải đấu.**

## 1. Mở demo ngay, không cần dịch vụ thật

Cần Node.js 22.12+ hoặc 24+, npm. Dependencies đã cài trong workspace này; chỉ cần `npm.cmd ci` nếu mới clone hoặc chưa có `node_modules`.

```powershell
cd E:\report\web\lab\lab4\hw\hw2
# Khi cần cài dependencies:
npm.cmd ci
# Frontend demo, không cần .env/backend/MongoDB:
npm.cmd run demo
```

Mặc định **http://127.0.0.1:5175/**, tự mở route `/dossier/himass`. Hai route chính:

- `http://127.0.0.1:5175/dossier/himass`
- `http://127.0.0.1:5175/dossier/tanvuu`

Nếu cổng bận, Vite có thể chọn cổng khác; dùng URL terminal in ra hoặc `npm.cmd run demo -- --port 5176 --strictPort`.

Nhãn **DEMO · Dữ liệu mô phỏng** luôn hiển thị. Clock demo là đồng hồ máy; hồ sơ/đơn mẫu lưu localStorage `lab4-hw2-demo-v1`, session ở `lab4-hw2-session`. Deadline neo khi khởi tạo lần đầu: Himass +6 giờ, TanVuu +24 giờ, không gia hạn khi reload/chuyển route.

**Làm mới demo** xóa namespace demo (cả hai hồ sơ/đơn demo trong browser này), tải lại và tạo deadline mẫu mới; không xóa MongoDB hoặc dữ liệu HW1. Chuyển mode không sao chép đơn giữa localStorage và MongoDB. Nếu chặn storage, mở cửa sổ thường/cho phép storage; UI sẽ báo lỗi thay vì giả vờ đã lưu.

## 2. Chạy backend và frontend với MongoDB thật

Backend persistence là Express + Mongoose 8. Cần MongoDB local đang chạy hoặc URI Atlas. Dữ liệu seed vẫn là tình huống mô phỏng; database thật không biến nó thành vụ việc thật.

Terminal 1 — cấu hình và chạy backend:

```powershell
cd E:\report\web\lab\lab4\hw\hw2
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Sửa MONGODB_URI trong .env bằng editor.
# Mẫu local: mongodb://127.0.0.1:27017/lab4_hw2
npm.cmd run seed
npm.cmd run server
```

Terminal 2 — frontend kết nối API thật:

```powershell
cd E:\report\web\lab\lab4\hw\hw2
npm.cmd run dev
```

Mở URL Vite in ra, chọn **MongoDB thật** nếu cần. Backend mặc định `http://127.0.0.1:3002`; Vite proxy `/api` về cổng này. Đổi PORT trong `.env` thì đổi target proxy trong `vite.config.js` tương ứng. HW1 dùng cổng khác nên có thể chạy riêng.

URI chỉ ở server; `.env` đã gitignore. Thiếu URI: fail fast `MONGODB_URI missing`. Backend không tự fallback sang demo, lỗi kết nối hiện retry/link mở demo trên frontend.

Seed upsert 2 dossiers, giữ deadline đã tồn tại và tất cả appeals. **Chạy seed lại không mở lại SLA hết hạn.** Muốn một đợt DB thử nghiệm mới, cấu hình tên database thử nghiệm mới rồi seed; hoặc chủ động chỉnh deadline trong database thử nghiệm của bạn. Không có lệnh xóa DB tự động trong dự án.

| Cách chọn | Nguồn dữ liệu |
| --- | --- |
| `npm.cmd run demo` | Mặc định local demo, không HTTP API |
| `npm.cmd run dev` | Mặc định backend + MongoDB |
| `?mode=demo` hoặc link Bản demo | Ép demo trên frontend đang mở |
| `?mode=database` hoặc link MongoDB thật | Ép API thật; cần bật backend |

Các link mode reload trang để giữ nguồn dữ liệu nhất quán. Có thể chuyển hai mode trên cùng frontend, không cần chạy hai Vite servers.

## 3. Kịch bản trình bày

1. Mở demo và nêu rõ nhãn mô phỏng. Xem dossier Himass: mức giả định 90 ngày, các mốc 30/60/90; matrix cho 3.00× / 1.50× / 1.00×.
2. Chọn TanVuu để thấy route `/dossier/tanvuu`, dữ liệu 45 ngày và matrix khác. Draft của hồ sơ trước không đi theo hồ sơ mới.
3. Quay về Himass; nhập email sai để thấy validation realtime. Bấm **Điền ví dụ**, tự tick xác nhận mô phỏng, rồi **Gửi đơn demo**. Đợi clock sync xong nếu nút còn khóa.
4. Xem biên nhận RECEIVED, đổi dossier rồi quay lại hoặc reload: đơn đã lưu theo session. Mỗi session/player có một đơn; không có tự động xử thắng/thua.
5. Chuyển sang tab khác rồi quay lại để hook đồng bộ clock; có nút **Đồng bộ lại**. Không có browser proof tự động cho thao tác tab trong phiên thực hiện này; xem audit.
6. **Làm mới demo** để trình bày lại từ đầu. Với backend thật: seed, bật API, chọn MongoDB thật, gửi và reload để đọc biên nhận DB.

Form có tên, email, lý do, nội dung 50–3000 ký tự, URL HTTPS tùy chọn và xác nhận mô phỏng. Chỉ gửi khi hợp lệ, clock đã sync và SLA còn mở; server kiểm tra deadline/validation lại. URL bổ sung chỉ lưu dưới dạng text, không tự tải hoặc gửi file.

## 4. SLA và ma trận

`useAppealSlaTimer(deadlineEpochMs, readTime)`:

- Tick 250ms chỉ tính lại `max(0, deadline - (Date.now() + serverOffset))`, không trừ từng giây.
- Offset lấy từ server time trừ midpoint của thời điểm bắt đầu/kết thúc request.
- Sync khi mount, nút retry, `visibilitychange` trở lại visible; abort request cũ và cleanup khi đổi route/unmount.
- Không cho submit khi syncing/error/expired. Deadline hiển thị theo giờ Việt Nam; ngày/giờ/phút/giây không âm.
- HTTP latency, độ chính xác đồng hồ và môi trường chạy vẫn giới hạn độ chính xác; đây không phải cam kết đồng hồ phân tán tuyệt đối. Server là nơi quyết định hết hạn.

Ma trận tính trong render bằng useMemo từ dossier, không lưu state riêng. Công thức lựa chọn: ratio = sanctionDays/referenceDays; ≥2 cao, >1 cao hơn, ≤1 trong mức; reference 0 → N/A. Đây là công thức demo, không phải quy định chính thức hay kết luận pháp lý.

## 5. API và tổ chức source

| Endpoint | Hành vi |
| --- | --- |
| GET `/api/time` | `{ serverNowMs }`, no-store |
| GET `/api/dossiers` | Danh sách dossiers |
| GET `/api/dossiers/:playerId` | Dossier hoặc 404 |
| GET `/api/dossiers/:playerId/appeals?sessionId=<uuid>` | Đơn của phiên/player, no-store |
| POST `/api/appeals` | `{ id, sessionId, playerId, appellantName, email, grounds, statement, evidenceUrl, consent }` |

POST mới 201, retry cùng id/nội dung 200, validation 400, dossier lạ 404, trùng đơn/id khác payload 409, hết hạn 410, DB error 500. Grounds: PROPORTIONALITY / PROCEDURE / NEW_EVIDENCE. `id`/`sessionId` UUID v4; client gửi string, không dùng object/array.

`shared/`: fixture và validation/matrix. `src/FairPlayAppealPortal.jsx`: routing/layout. `src/components/DossierView.jsx`: load dossier, derived matrix, SLA. `src/form/`: Context/form. `src/hooks/`: SLA. `src/api/`: chọn mode và demo adapter. `server/`: models, API, startup, seed.

Mỗi session/player có unique index; idempotency theo UUID. Session chỉ là cách phân tách dữ liệu cho bài tập, **chưa có authentication/authorization, thông báo email, upload hoặc dashboard xử lý đơn**; các chức năng đó không nằm trong hình. Không dùng dữ liệu cá nhân thật. Không triển khai công khai như cổng tiếp nhận chính thức.

## 6. Kiểm tra và trạng thái

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

`build` tạo frontend trong `dist` (mặc định API mode; vẫn chọn demo bằng query). Preview là xem static build; để chạy full-stack dùng Vite dev/proxy + backend như trên. Khi hosting ngoài cần cấu hình SPA fallback cho `/dossier/*` và proxy API; hosting chưa triển khai trong bài.

Kết quả thực hiện: **18 tests / 6 files PASS**, gồm 2 shared, 2 hook, 3 demo, 2 client mode, 5 UI và 4 API/MongoDB tests. **Production build PASS.** API tests tự chạy tiến trình MongoDB tạm thật qua `mongodb-memory-server`, không dùng `.env`/DB người dùng; lần đầu có thể cần tải binary, cache trong `.verification/mongodb-binaries`. UI/hook tests dùng jsdom, không phải browser rendering.

Demo server `http://127.0.0.1:5175/` khởi động; 9 URL gồm route/module/CSS đều 200, CSS parse thành công. **NOT VERIFIED:** browser screenshot, layout desktop/mobile/touch, console browser và MongoDB/Atlas do người dùng cấu hình. Browser host/native pipe không truy cập được.

Theo dõi việc hoàn thành trong [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md), yêu cầu/lựa chọn trong [PROJECT_RULES.md](PROJECT_RULES.md), bằng chứng lỗi trong [AI_AUDIT.md](AI_AUDIT.md), post-mortem kiến trúc theo tên slide trong [AI_FAILURE_AUDIT.md](AI_FAILURE_AUDIT.md). HW2 được commit riêng theo nhóm task theo yêu cầu bàn giao; không push, không sửa HW1.
