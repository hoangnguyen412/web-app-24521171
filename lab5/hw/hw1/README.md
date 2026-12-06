# Frame — Lab 5 Homework 1

Frontend React JSX cho telemetry reels, đối chiếu đề HW1 và Code Contract Slide 30. Chỉ làm trong thư mục này. Backend Express 5/Mongoose 8 mới được giữ ở mức dependency target và contract; chưa có server hoặc MongoDB chạy thật.

## Chạy demo

Node.js 24 được dùng khi kiểm tra. Chạy trong `lab5/hw/hw1`:

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở URL Vite in ra, mặc định `http://127.0.0.1:5173`. Demo không cần credentials, MongoDB hoặc mạng bên ngoài. Video MP4 local và ba clips dùng chung nguồn tổng hợp; telemetry và player/stage associations đều là fixture, luôn có nhãn DEMO. Link báo bên ngoài chỉ cung cấp bối cảnh vụ việc.

Chọn Himass/TanVuu và Group stage/Finals để lọc kết hợp; chọn comparison zone để thấy regional variance thay đổi. Cuộn dọc để chuyển clip. Video ngoài vùng nhìn tự pause; có nút play/pause và mute. Nguồn tổng hợp không có audio. Reduced motion tắt tự autoplay ban đầu và marquee; vẫn phát video thủ công được.

## Kiểm tra

```powershell
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:browser
npm.cmd run build
npm.cmd run preview
```

- Vitest: 23 tests qua, bao gồm ngưỡng badge, variance, lọc kết hợp, schema, AbortController, stale response, retry, autoplay rejection, visibility/manual pause, promise race và fallback không có IntersectionObserver.
- Playwright Chromium: 6 tests qua trên desktop 1440×900 và Pixel 7 emulation. Kiểm tra video thực sự phát, clip offscreen pause, snap, bộ lọc, stable ID giữ mute state, zone, empty/loading/error/invalid response/retry, bàn phím và reduced motion.
- axe WCAG 2 A/AA, 2.1 AA, 2.2 AA: không có violations trong hai trạng thái được kiểm tra. Chưa chứng nhận WCAG đầy đủ, chưa thử screen reader hoặc thiết bị điện thoại vật lý.
- Build production qua. MP4 đã được ffprobe xác nhận 60/1 fps, 360 frames, 6 giây; không có phép đo khẳng định máy người dùng render đủ 60fps.
- Ảnh browser do tests tạo ở `test-results/desktop-initial.png` và `mobile-initial.png`; thư mục này được gitignore. Đã xem trực tiếp cả hai ảnh khi giao bài.

## Nối backend sau này

Copy `.env.example` thành `.env`, đặt:

```dotenv
VITE_DATA_MODE=api
VITE_API_BASE_URL=http://localhost:3001
```

Khởi động lại Vite. Nếu frontend và backend cùng origin, để base URL trống. Backend khác origin phải cấu hình CORS cho frontend. Các biến VITE là public, không đặt secrets vào đó. Mode `api` gọi `GET /api/v2/reels`; lỗi API hiển thị retry, không âm thầm trả fixtures.

Đây là **contract tích hợp frontend đề xuất**, chưa phải endpoint đang tồn tại. GET trả HTTP 200 với JSON array; dùng `[]` khi chưa có clips. Một bản ghi demo đầy đủ ở `public/fixtures/reels.json`:

| Field | Contract |
| --- | --- |
| `_id` | String không rỗng, unique; React key ổn định |
| `player` | `Himass` hoặc `TanVuu` |
| `stage` | `Group stage` hoặc `Finals` — nhãn stage là lựa chọn demo |
| `title` | String không rỗng |
| `videoSrc` | URL HTTP(S) hoặc đường dẫn media tương đối |
| `sourceFps` | Số dương, frame rate nguồn đã kiểm tra |
| `telemetry` | `{ fps, verticalRecoilDeg, syncOffsetMs }`, số hữu hạn, fps không âm |
| `provenance` | `{ kind: 'demo' \| 'verified', video: string, telemetry: string }`; mô tả nguồn/phương pháp xác minh |

`kind: verified` phải được bên cung cấp dữ liệu xác minh thật; frontend chỉ ghi SOURCE và hiển thị provenance, không tự chứng thực dữ liệu. HUD nhận `telemetry` và `zone` đúng Slide 30; `telemetry.isDemo` là metadata trình bày được thêm khi render. Comparison zone hiện là baseline demo: Asia 12°, Europe 13.5°, `calcZoneDelta = verticalRecoilDeg - baselineRecoilDeg`. Không diễn giải nó thành phân tích thống kê thật.

`server/package.json` và lockfile giữ dependency target Express 5/Mongoose 8 cho bước backend; không có lệnh chạy server giả. Frontend không gửi signatures, không giả số endorsements hay trạng thái đã ký. Khi làm backend, đáp ứng cả PATCH endorse và POST signatures, unique compound index, fingerprint phía server, transaction bao insert + `$inc`, E11000 → 409 và không tăng counter. Chi tiết trong PROJECT_RULES.

## Tài liệu và lịch sử

- [PROJECT_RULES.md](PROJECT_RULES.md): requirements, tiêu chí frontend và backend contract còn lại.
- [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md): WBS, subtasks, dependencies, acceptance và trạng thái.
- [AI_AUDIT.md](AI_AUDIT.md): mâu thuẫn, quyết định, lỗi thực tế và verification boundaries.
- [SOURCES.md](SOURCES.md): nguồn case, video, telemetry và cách tái tạo.

Lịch sử atomic commits, từ setup đến verification:

```powershell
git log --reverse --oneline -- .
```

Không implement HW2/3, WebMCP, chat, auth hoặc deployment trong bài này.
