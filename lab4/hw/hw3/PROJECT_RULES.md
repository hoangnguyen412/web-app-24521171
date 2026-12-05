# Lab 4 · HW3 — Project Rules

## Nguồn và phạm vi

Chỉ làm `lab4/hw/hw3`. HW2 đã được cập nhật tài liệu và commit riêng trước bước này; không sửa tiếp HW1/HW2. Đọc lại 6 hình trong hội thoại:

- **Slide30 — Homework3 Code Contract: PhotoGalleryLayout.jsx & Native HTML5 dialog Modal** là hình liên quan HW3.
- HOMEWORK1/slides31–32 là swipe; HOMEWORK2/slide33 là tribunal; không đưa các yêu cầu đó vào gallery.
- Bộ hình chưa có slide checklist HW3 khác. Không tự gọi backend, upload, login, AI audit số lượng bug hoặc ảnh cụ thể là yêu cầu chính thức.

## Contract chính thức từ slide30

1. React Router `useSearchParams()` đồng bộ query URL.
2. `selectedPhotoId = searchParams.get('photoId')`; modal state derive trực tiếp từ URL, không giữ bản sao selected photo/open trong state.
3. Native HTML5 `<dialog>` với `useRef`; effect gọi `showModal()` khi chọn ảnh, `close()` khi bỏ lựa chọn.
4. Đóng dialog phải đồng bộ URL; ví dụ slide dùng `onClose={() => setSearchParams({})}`.
5. Có focus trap, focus management theo mục tiêu WCAG2.2AA trên slide; cần kiểm chứng browser thật trước khi tuyên bố đạt chuẩn.

## Lựa chọn triển khai bổ sung

- React + Vite + React Router, JavaScript ESM; một route gallery và not-found. Không cần backend/dịch vụ/URI theo contract đã cung cấp.
- Demo dùng ảnh mẫu tải về local, có tác giả/nguồn/attribution; không phụ thuộc mạng lúc chạy. Không tạo upload hay tài khoản giả.
- Giữ các query không liên quan khi đổi/xóa `photoId` (an toàn hơn xóa toàn bộ như ví dụ tối giản của slide). Query filter/search là tiện ích demo, cũng lưu trên URL.
- Gallery có grid responsive, search/category, empty/error image fallback, clear filter, thông tin ảnh và modal. Ảnh chọn theo ID tồn tại, không theo index; ID lạ hiện thông báo trong dialog để có thể đóng/điều hướng.
- `showModal()` dùng modal/top layer/inert nền native, không tự dựng div giả modal. Focus ban đầu vào nút đóng; native dialog giới hạn focus; khi đóng trả về đúng thumbnail đã mở, hoặc heading gallery nếu deep-link/thumbnail không còn hiện.
- Escape/onCancel đóng bằng cập nhật URL, không để native close và URL lệch nhau. OnClose bảo vệ các close event cũ khi chuyển URL nhanh; dùng ref đọc URL selection mới nhất.
- Khi URL bỏ `photoId` (Back, Forward, filter update), close dialog và trả focus sau close. Khi URL đổi ảnh đang mở, không gọi showModal trùng.
- Click nền modal ngoài bounds để đóng; click trong nội dung không đóng. Có nút trước/sau và ArrowLeft/Right trong modal, không bắt phím trong editable control. Chuyển ảnh replace URL để tránh lịch sử dài; mở từ grid push; đóng UI replace và xóa đúng `photoId`.
- Cleanup an toàn với React StrictMode; không bắt chước focus trap bằng vòng event listener toàn cục khi native đã có cơ chế này. Không chứng nhận WCAG toàn diện chỉ nhờ test jsdom.
- Mobile: local scroll trong dialog, ảnh object-fit contain, controls >=44px, text dễ đọc, reduced-motion, labels/alt/error/status, focus ring.

## Quy trình và kiểm tra

Tạo TASK_DECOMPOSITION, PROJECT_RULES, AI_AUDIT trước code. Test contract trước implementation; ghi đúng lỗi quan sát, không tạo bug giả. Kiểm tra URL/deep link/history/close/focus logic, production build và assets. jsdom phải mô phỏng API dialog vì không render native modal: test này không thay bằng chứng focus trap/top-layer/browser.

Thử browser; nếu host/native pipe unavailable thì ghi NOT VERIFIED và hoàn tất phần còn lại. Dependencies/lockfile riêng HW3. Người dùng đã yêu cầu commit riêng HW3 theo nhóm task trong lượt chốt; không push. Không chạy lại test/build đã pass nếu chỉ cập nhật tài liệu/chia commit.

Tài liệu kỹ thuật: https://reactrouter.com/api/hooks/useSearchParams ; https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog .
