# Lab 4 · HW1 — Hẹn hò nhưng không yêu

Full-stack swipe deck độc lập. Chỉ HW1; cách đối chiếu 6 hình và chi tiết contract trong [PROJECT_RULES.md](PROJECT_RULES.md).

## Chạy bài (PowerShell)

Cần Node.js 22.12+ hoặc 24+, npm và MongoDB đang chạy (local hoặc Atlas).

```powershell
cd E:\report\web\lab\lab4\hw\hw1
npm.cmd ci
Copy-Item .env.example .env
# Sửa MONGODB_URI trong .env nếu dùng Atlas / MongoDB khác.
npm.cmd run seed
npm.cmd run server
```

Terminal thứ hai:

```powershell
cd E:\report\web\lab\lab4\hw\hw1
npm.cmd run dev
```

Mở URL Vite in ra (mặc định `http://127.0.0.1:5173`). Vite proxy `/api` tới `http://127.0.0.1:3001`. Nếu đổi PORT server, sửa target trong `vite.config.js` tương ứng. MongoDB không được thay bằng mock khi chạy ứng dụng. `.env` không được commit. Seed upsert 5 hồ sơ hư cấu, giữ nguyên swipes.

## Tương tác

- Click vào vùng bộ thẻ hoặc Tab tới vùng đó rồi dùng `←` bỏ qua, `→` thích, `↑` đặc biệt, `Backspace` hoàn tác. Khi focus nằm trên nút, dùng Enter/Space để kích hoạt nút đó.
- Có thể dùng các nút hoặc kéo ngang/lên hơn 50px bằng pointer. Tap, kéo xuống và pointercancel không tạo swipe.
- Queue theo thứ tự hồ sơ. Undo lấy đúng lượt cuối của stack, phục hồi card và tự tính lại điểm.
- Score = tổng `LIKE +10`, `PASS -5`, `SUPER_LIKE -5` theo công thức slide. Không lưu score riêng.
- Tải lại trang giữ lịch sử qua MongoDB và UUID phiên lưu trong localStorage. Đổi browser/profile hoặc xóa localStorage tạo phiên khác.
- Khi có lỗi ghi/mất kết nối, chọn **Tải lại dữ liệu** để lấy trạng thái server trước khi tiếp tục.

## API / dữ liệu

| Endpoint | Kết quả |
| --- | --- |
| GET `/api/profiles` | 200, mảng profile theo order, truy vấn lean |
| GET `/api/swipes?sessionId=<uuid>` | 200, history theo position |
| POST `/api/swipe` | Body `{ id, sessionId, profileId, type }`; 201 khi mới, 200 khi retry cùng id/payload |
| DELETE `/api/swipe/:id?sessionId=<uuid>` | 204 khi xóa đúng đỉnh stack |

`id`, `sessionId` dùng UUID v4. Type: LIKE / PASS / SUPER_LIKE. 400 cho payload/id/profile không hợp lệ; 409 nếu sai card đầu queue, sai đỉnh undo hoặc id đã dùng cho payload khác. GET/list history và DELETE là lựa chọn triển khai bổ sung để persistence đầy đủ; slide chỉ nêu GET profiles và POST swipe.

Models: Profile (string id, name, age, occupation, bio, interests, color, emoji, order), Swipe (UUID id, sessionId, profileId, type, position, timestamps). Unique index bảo vệ position và profile trong một phiên. Session write lock áp dụng cho **một tiến trình API demo**, không phải giải pháp phân tán. Session UUID là phân tách dữ liệu demo, không phải xác thực hoặc phân quyền.

## Kiểm tra

```powershell
npm.cmd test
npm.cmd run build
npm.cmd ls mongoose
```

Test API tự chạy `mongodb-memory-server`: một tiến trình MongoDB thật với database tạm, tách khỏi `.env` và dữ liệu người dùng. Lần đầu có thể cần tải binary MongoDB từ nhà phát hành; cần quyền truy cập mạng. Binary cache nằm trong `.verification/mongodb-binaries`. Test frontend dùng jsdom và API mock; test API dùng Supertest + Mongoose + MongoDB thật.

Kết quả lần thực hiện này và phần chưa xác minh nằm trong [AI_AUDIT.md](AI_AUDIT.md), tiến độ nằm trong [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md).

Checklist browser còn cần chạy khi có browser: mở desktop/mobile, Tab tới deck, thử bốn phím, kéo bằng chuột/touch, hủy gesture, hết thẻ, undo nhiều lần, reload và kiểm tra console. Layout/touch thiết bị thật hiện **NOT VERIFIED**.

`npm run build` tạo static frontend. Lệnh dev/proxy ở trên là cách chạy full-stack được cấu hình; không có triển khai hosting production trong phạm vi bài.
