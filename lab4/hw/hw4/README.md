# Lab 4 · HW4 — Slide 31–33 Contract Suite

**Cách hiểu:** Không có đề HW4 độc lập khác trong6 hình đã gửi. Slide31–32 ghi Homework4 nhưng là swipe/backend đã khớp HW1; slide33 ghi Homework4 nhưng là FairPlay/SLA đã khớp HW2. HW4 này là bản source độc lập đáp ứng chính các contract đó, tái sử dụng code cũ và ghi rõ nguồn trong [REUSE_MAP.md](REUSE_MAP.md). Không thêm gallery slide30 hoặc nghiệp vụ ngoài hình.

## Mở demo không cần MongoDB/backend

Cần Node.js22.12+ hoặc24+, npm. Dependencies đã cài trong workspace; `npm.cmd ci` dành cho máy mới/chưa có node_modules.

```powershell
cd E:\report\web\lab\lab4\hw\hw4
# Khi cần cài dependencies:
npm.cmd ci
npm.cmd run demo
```

Mở **http://127.0.0.1:5177/**, tự chuyển `/swipe`. Dùng thanh HW4 trên cùng để chọn:

- `/swipe?mode=demo`: SwipeDeck, slide31–32.
- `/dossier/himass?mode=demo`: FairPlay Himass, slide33.
- `/dossier/tanvuu?mode=demo`: FairPlay TanVuu, slide33.

Mỗi phần có nhãn demo và nơi lưu rõ ràng. Mode demo không gọi HTTP API; dùng5 profile hư cấu và2 dossiers mô phỏng lưu localStorage riêng HW4. Không cần tài khoản, API key hoặc dịch vụ ngoài. Tất cả case facts/mức phạt trong FairPlay đều giả định học tập, không phải sự kiện thật về tuyển thủ.

Nếu cổng bận, dùng URL Vite in ra hoặc `npm.cmd run demo -- --port 5178 --strictPort`.

## Chạy đầy đủ với API/MongoDB thật

Backend chung dùng Express + Mongoose major8, giữ nguyên các endpoint của hai module. Cần MongoDB local đang chạy hoặc URI Atlas thử nghiệm của bạn.

Terminal1 — backend:

```powershell
cd E:\report\web\lab\lab4\hw\hw4
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Sửa MONGODB_URI trong .env bằng editor.
# Mẫu: mongodb://127.0.0.1:27017/lab4_hw4
npm.cmd run seed
npm.cmd run server
```

Terminal2 — frontend API mode:

```powershell
cd E:\report\web\lab\lab4\hw\hw4
npm.cmd run dev
```

Mở URL frontend, chọn **MongoDB thật** nếu cần. Backend mặc định `http://127.0.0.1:3004`, Vite frontend5177 proxy `/api` về3004. Nếu đổi PORT trong `.env`, sửa proxy target trong `vite.config.js` tương ứng. Dùng database HW4 riêng như mẫu để giữ DB bài trước độc lập.

Thiếu URI thì startup báo `MONGODB_URI missing`; kết nối thất bại không tự chuyển sang demo. URI chỉ server, `.env` đã gitignore. Seed upsert5 profiles và2 dossiers; không xóa swipes/appeals, không gia hạn deadline đã có. Muốn lượt SLA thử nghiệm mới ở API mode cần chủ động dùng DB thử nghiệm mới/cập nhật deadline của DB thử nghiệm; không có lệnh tự xóa DB.

| Cách mở | Mode |
| --- | --- |
| npm.cmd run demo | Mặc định local demo |
| npm.cmd run dev | Mặc định API thật |
| ?mode=demo hoặc link Bản demo | Ép demo trên route hiện tại |
| ?mode=database hoặc link MongoDB thật | Ép API, cần backend |

Link đổi mode reload trang; thanh chuyển contract giữ query mode. Không chuyển/copy history giữa demo và DB. Session UUID chỉ phục vụ demo isolation, không thay authentication.

## Kịch bản demo contract

### Slide31–32 / SwipeDeck

Click hoặc Tab vào vùng bộ thẻ rồi dùng `←` bỏ qua, `→` thích, `↑` đặc biệt, `Backspace` undo. Có pointer drag và nút tương ứng. Ngưỡng gesture >50px, tap/kéo xuống/cancel không swipe. Khi focus ở nút dùng Enter/Space.

Queue theo thứ tự profile, undo theo LIFO. LIKE+10; PASS−5; SUPER_LIKE−5 vì công thức slide chỉ cộng10 khi `type === 'LIKE'`. Điểm derive từ history, không có state score riêng. Swipe Mai sang phải rồi Minh lên trên: tổng5; undo trả Minh và tổng10. Reload giữ history ở nguồn đang chọn. Nút Chơi lại demo chỉ reset history swipe HW4 hiện tại.

Trong API mode, GET profiles từ MongoDB; POST swipe mới201, validation400; ref lock/idempotency/unique indexes chặn duplicate. History/undo API bổ sung được giữ từ HW1 để demo persistence đủ luồng.

### Slide33 / FairPlay

Chuyển FairPlay, chọn Himass/TanVuu để thấy route/matrix khác nhau. Matrix useMemo từ dossier; ratio và mốc so sánh chỉ là công thức dữ liệu mô phỏng được giữ từ HW2, không phải quy định giải đấu.

Timer tính từ timestamp tuyệt đối cộng server offset, sync khi mount/quay lại tab/nút Đồng bộ lại; cleanup khi unmount. Demo dùng đồng hồ local và neo deadline Himass+6h/TanVuu+24h từ lần khởi tạo đầu, reload không gia hạn. API mode lấy server time, server kiểm tra lại deadline khi submit.

Form Context/validation được giữ từ HW2: dùng Điền ví dụ, tự tick xác nhận mô phỏng, gửi đơn demo và xem RECEIVED. Đây là xác nhận đã lưu, không phải phán quyết. Mỗi session/player một đơn; lỗi mạng chưa rõ trạng thái buộc sync lại. Reset demo FairPlay chỉ xóa namespace appeals HW4, không đụng swipe hoặc các bài trước.

## API giữ từ source cũ

| Nhóm | Endpoint |
| --- | --- |
| Swipe | GET /api/profiles; GET /api/swipes?sessionId=...; POST /api/swipe; DELETE /api/swipe/:id?sessionId=... |
| FairPlay | GET /api/time; GET /api/dossiers; GET /api/dossiers/:playerId; GET /api/dossiers/:playerId/appeals?sessionId=...; POST /api/appeals |

POST swipe body `{id, sessionId, profileId, type}`. POST appeal body `{id, sessionId, playerId, appellantName, email, grounds, statement, evidenceUrl, consent}`. UUID phải là string v4; fields validation dùng contract đã có. Appeal mới201, exact retry200, invalid400, dossier lạ404, duplicate409, hết hạn410. Error DB500 không lộ URI.

Root Express dispatch các endpoint profiles/swipes/swipe về module swipe (parser8KB), còn lại về module appeals (parser16KB). Hai nhánh giữ error handlers riêng; cùng chạy một connection MongoDB, collections khác nhau.

## Source và dữ liệu

- `src/App.jsx`: shell/navigation/root routes; `src/swipe/`, `src/appeals/`: snapshots ứng dụng.
- `shared/swipe/`, `shared/appeals/`: fixtures, validation/matrix.
- `server/swipe/`, `server/appeals/`: API/models; root server compose/seed/startup.
- `scripts/scope-styles.mjs`: công cụ prefix CSS idempotent, chỉ đọc/ghi styles HW4. Nếu cần chạy lại: `node scripts/scope-styles.mjs`.
- Styles scoped `.hw4-swipe`/`.hw4-appeals`; shell có CSS riêng, không sửa globals của bài gốc.
- Storage: `lab4-hw4-swipe-session`, `lab4-hw4-swipe-demo-history:<sessionId>`, `lab4-hw4-appeals-session`, `lab4-hw4-appeals-demo-v1`.

Không import runtime hoặc link node_modules từ bài khác. Không thêm login/upload/email/adjudication/gallery/AI agent. Không nhận là hệ thống production hay cổng giải đấu thật.

## Verification và giới hạn

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

**39 tests / 13 files PASS; production build PASS.** Gồm regression của snapshots chạy trong HW4 và4 integration checks mới:2 root SPA/namespace/no-HTTP tests,1 CSS isolation test,1 combined API/DB test. Không chạy lại bài cũ.

Ngoài test, đã chạy entrypoint seed và server thật với MongoDB tạm: GET profiles/dossiers/time200, POST swipe/appeals201; dọn đúng tiến trình/DB tạm sau kiểm tra. Đây không phải kiểm chứng Atlas/URI riêng của người dùng. Dev frontend smoke11 URL routes/modules/CSS đều200.

**NOT VERIFIED:** browser desktop/mobile, keyboard/pointer/touch thật, visible-tab thật, console, tính thị giác của CSS isolation và Atlas/DB người dùng. Browser native pipe/access host vẫn unavailable. jsdom, parser CSS và HTTP200 không thay screenshot/runtime browser.

Build tạo static frontend trong dist. Preview để xem build; chạy full-stack theo dev/proxy + server ở trên. Chưa deploy hosting; host riêng cần SPA fallback và API proxy. Các dữ liệu/số liệu/phương án demo được phân biệt với yêu cầu hình trong PROJECT_RULES.

Xem [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md), [PROJECT_RULES.md](PROJECT_RULES.md), [AI_AUDIT.md](AI_AUDIT.md), [REUSE_MAP.md](REUSE_MAP.md). HW3 đã commit riêng trước HW4; HW1–3 giữ nguyên. HW4 commit theo nhóm task theo ủy quyền người dùng, không push.
