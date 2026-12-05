# Lab 4 · HW2 — Project Rules

## 1. Nguồn yêu cầu và phạm vi

Chỉ làm `lab4/hw/hw2`; không sửa HW1 hoặc bài khác. Đã đọc lại 6 hình trong hội thoại và source tham khảo (HW1 package/config; Ex3 FormContext; Lab3 HW3 absolute-clock timer). HW2 hiện chưa có source.

| Hình | Quyết định |
| --- | --- |
| HOMEWORK 2 — Full-Stack Esports Fair-Play Appeal Tribunal | Đề chính HW2. Footer ghi Homework 03 không nhất quán; dùng tiêu đề và nội dung |
| Slide 33 — FairPlayAppealPortal.jsx & useAppealSlaTimer.js | Contract khớp HW2 dù tiêu đề ghi Homework 4 |
| HOMEWORK 1 + slide 31/32 (swipe, profiles/swipe API) | HW1, không áp yêu cầu swipe/API đó cho HW2 |
| Slide 30 — PhotoGalleryLayout / dialog | Bài gallery, ngoài phạm vi |

## 2. Yêu cầu chính thức từ hình

- Full-stack tribunal, hồ sơ Himass và TanVuu.
- Dynamic dossier route `/dossier/:playerID`; hỗ trợ `/dossier/himass`, `/dossier/tanvuu`.
- Appeal form dựa trên React Context, validation field theo thời gian thực.
- `useAppealSlaTimer()` dùng timestamp tuyệt đối và delta đồng hồ, không giảm counter theo tick. Khi `visibilitychange` chuyển visible phải đồng bộ lại với server; cleanup interval/listener/request.
- Disproportionality matrix tính trong render bằng `useMemo(() => computeMatrix(dossierData), [dossierData])`; không lưu ma trận riêng bằng state/effect.
- Post-mortem architecture audit: có `AI_AUDIT.md` theo yêu cầu người dùng và `AI_FAILURE_AUDIT.md` theo tên trên slide. Hai file liên kết nhau, không bịa lỗi, ảnh DevTools, test hoặc case facts.

## 3. Lựa chọn triển khai, không phải nội dung được hình quy định

- React/Vite/React Router, Express + Mongoose 8, JavaScript ESM. MongoDB là lựa chọn persistence cho full-stack; slide 32 thuộc swipe nên không ép schema/endpoint của HW1 vào HW2.
- Tất cả chi tiết vụ việc, mức phạt, mốc SLA, dẫn chứng là **mô phỏng học tập**. Không khẳng định hành vi hoặc phán quyết thật của tuyển thủ; nhãn mô phỏng luôn hiện trên giao diện.
- Matrix: ratio = sanctionDays / referenceDays, deltaDays = sanctionDays - referenceDays; >=2 chênh lệch cao, >1 chênh lệch, <=1 trong mức tham chiếu. Đây là công thức demo, không phải quy định giải đấu hay kết luận pháp lý. Reference có thể bằng 0 thì ratio N/A.
- Form: tên 2–80 ký tự, email hợp lệ <=254, grounds thuộc enum, statement 50–3000 ký tự, evidence URL HTTPS không credentials (tùy chọn, <=2048), consent bắt buộc. Text trim trước validate/lưu. Client và server cùng hàm validation; server luôn kiểm tra lại deadline.
- API: GET dossiers, GET dossier theo id, GET time, GET appeals của session/player, POST appeal. POST có UUID idempotency, một đơn cho mỗi session/player, validation400, không tìm thấy404, quá hạn410, trùng đơn409; lỗi DB500 không lộ credentials.
- Demo frontend không cần server/URI: hồ sơ/clock/history local, lưu namespace riêng trong localStorage. SLA được neo khi mở lần đầu và giữ qua reload. Có reset demo để trình bày lại; không xóa hoặc ghi MongoDB.
- Backend thật không tự fallback demo. URI chỉ server, thiếu URI fail fast. Seed riêng, không seed khi startup. Session UUID là demo isolation, không thay authentication.
- SLA: offset = serverNowMs - midpoint(requestStart, requestEnd); remaining = max(0, deadline - (Date.now() + offset)); đồng bộ khi mount/visible và nút retry. Không cho gửi khi clock chưa sync, đang sync/lỗi hoặc hết hạn; server kiểm tra lại bằng giờ server.
- Gửi có ref lock chống double submit, AbortController/unmount guard; đổi route remount provider để không rò draft/kết quả giữa player; lỗi tải có retry, route lạ có not-found.
- Responsive desktop/tablet/mobile, semantic labels, focus ring, aria error/status, reduced motion, không cần font/ảnh ngoài.

## 4. Quy trình và bằng chứng

Tạo đủ ba tài liệu trước code; contract → test fail → implement → kiểm tra. Chỉ chạy kiểm tra có ý nghĩa; phân biệt jsdom/API integration/browser thật. Ghi rõ NOT VERIFIED nếu browser hoặc dịch vụ thật không truy cập được. Cài dependencies và lockfile riêng HW2. Người dùng đã yêu cầu commit riêng HW2 theo nhóm task trong lượt chốt; không push. Không chạy lại checks đã pass khi chỉ cập nhật tài liệu/chia commit.

Tài liệu đã đối chiếu: https://react.dev/reference/react/useContext và https://react.dev/reference/react/useMemo. Yêu cầu chính vẫn là hình người dùng gửi.
