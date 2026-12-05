# HW3 — AI Audit

## Trước implementation

- Đã đối chiếu 6 hình: chỉ slide30 thuộc gallery HW3. Không đưa yêu cầu swipe/tribunal hoặc backend của hai bài trước vào HW3.
- Tạo đủ ba tài liệu trước source. Chưa chạy test/build/browser ở thời điểm tạo tài liệu.
- Contract: URL là source of truth cho photoId, native dialog, focus management. Không giữ selected/open state riêng.
- Phải phân biệt kiểm tra API/lifecycle dialog được polyfill trong jsdom với focus trap và native modal trên browser thật.
- Không có chỉ tiêu số lượng bug trong hình này; không bịa lỗi, commit hoặc ảnh DevTools. Sẽ cập nhật kết quả thực tế khi hoàn tất.

## Kết quả thực tế — 2026-12-05, Asia/Saigon

| Hạng mục | Kết quả / giới hạn |
| --- | --- |
| Dependencies | Cài111 packages, audit tại lần cài0 vulnerabilities; lockfile riêng HW3 |
| Runtime | React19.3.1, React Router7.18.7, Vite8.4.1, Vitest4.1.12, jsdom27.4.0 |
| Tests | `npm.cmd test`: 2 files passed, 11 tests passed (9 UI, 2 helper) |
| Build | `npm.cmd run build`: PASS, 26 modules; JS273.46kB/gzip87.44kB, CSS12.63kB/gzip3.65kB |
| Demo server | `npm.cmd run demo -- --strictPort`: http://127.0.0.1:5176/ |
| Smoke | GET14 URL root/deep links/modules/CSS/8JPEG đều200; JPEG header hợp lệ;8 local/dist files khớp bytes; CSS parse120 rules |
| Ảnh mẫu | 8 ảnh tải qua Picsum, metadata từ info endpoint; đã xem contact sheet và viết alt/caption theo nội dung thực thấy |
| Browser | NOT VERIFIED: native pipe unavailable (os error2), browser access host unavailable, inventory rỗng |
| Scope/Git | HW2 chốt4 commit trước HW3; sau đó không sửa HW1/HW2. Người dùng đã ủy quyền commit HW3 theo nhóm task, không push |

## Lỗi thực tế đã quan sát

### A01 — Red phase thiếu module layout

Test được tạo trước layout; lần đầu `npm test` fail với `Failed to resolve import "./PhotoGalleryLayout.jsx"`. Sau khi viết layout và modal,5 test đầu pass; bổ sung các trường hợp native/backdrop/focus và helper đạt11/11. Đây là red do module chưa tồn tại, không phải assertion chứng minh implementation cũ sai. Không tạo fake bug để đủ số lượng.

## Static review và biện pháp phòng lỗi

| Rủi ro | Quyết định và bằng chứng |
| --- | --- |
| URL và open state lệch nhau | Chỉ derive selectedPhotoId từ searchParams; effect gọi native showModal/close; test deep link/Back/Forward |
| Đóng modal làm mất filter/query khác | Clone URLSearchParams, chỉ delete photoId; helper/UI tests giữ keep=yes |
| close event cũ xóa ảnh mới | pendingProgrammaticCloses ref đếm close do effect; guard dialog.open; test close event trễ sau khi mở ảnh mới |
| showModal gọi lặp trong StrictMode | Chỉ show khi !dialog.open; tests render trong StrictMode, polyfill ném nếu gọi lặp khi đang mở |
| Focus trả vào node bị remove | Kiểm tra trigger.isConnected, fallback heading; test filter làm thumbnail biến mất |
| Native close không cập nhật URL | onClose clear selection nếu chưa bị xử lý; test external native close |
| Escape/browser close khác URL | onCancel preventDefault rồi cập nhật URL; effect đóng modal, test cancel |
| Ảnh local thiếu | onError fallback với tên/ID, test lỗi ảnh; kiểm tra8 assets thực có và copy build |
| Caption bịa địa điểm hoặc credit | Xem ảnh thật, dùng mô tả cảnh vật; metadata author/source được lưu từ Picsum; không khẳng định địa điểm/ngày chụp |

Các mục trên là phòng ngừa có static/test evidence, không phải tuyên bố đã quan sát tất cả bug trong browser thật. Không có lỗi nghiệp vụ nào xuất hiện trong lượt test implementation này.

## Vì sao chưa đánh dấu WCAG/native modal là đã nghiệm thu

- jsdom không có top layer, inert background hoặc vòng focus native. `src/test/setup.js` chỉ polyfill open/close và close event để kiểm tra logic. Return-focus assertion là logic DOM trong jsdom, không thay manual keyboard test.
- Đã thử browser inventory; cả native pipe và browser host không kết nối được. Chưa quan sát Tab/Shift+Tab trong dialog, Escape thật, focus ring, click backdrop thật, scroll/zoom200%, mobile/touch hoặc console browser.
- Source dùng native dialog, alt/labels, skip link, focus return, controls>=44px, responsive/reduced motion và scroll nội bộ. Đây là implementation hướng tới contract trên slide, không phải chứng nhận WCAG2.2AA.
- Contact sheet chỉ kiểm tra assets, không phải ảnh chụp layout của ứng dụng.

## Nguồn kỹ thuật và ảnh

- https://reactrouter.com/7.18.7/api/hooks/useSearchParams — query update gây navigation, không mutate reference hiện tại.
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog — native modal/focus/cancel behavior.
- https://picsum.photos/ — endpoint ảnh cụ thể và metadata.
- https://unsplash.com/license — nguồn license ảnh. Lần open trực tiếp bằng web tool trả inaccessible; search result chính thức và trang Help Center hỗ trợ xác minh nguồn. Không tải ảnh từ nguồn thiếu attribution.
- Metadata/credits cụ thể và cách đặt caption: PHOTO_CREDITS.md.

## Bàn giao

README có đầy đủ lệnh cài/chạy/demo/build/preview, semantics history và checklist manual. Không cần backend/dịch vụ theo hình HW3 đã cung cấp. HW2 đã được commit riêng theo ủy quyền (`996b629`, `d14d4c2`, `7f9a01c`, `924ebd5`), không chạy lại test/build HW2 và không push. Lượt chốt này người dùng yêu cầu commit HW3 riêng theo nhóm task trong WBS; giữ nguyên bằng chứng 11 tests và build PASS, browser vẫn NOT VERIFIED; không chạy lại checks vì không đổi source HW3.
