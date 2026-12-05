# Lab 4 · HW3 — Stillframe Photo Gallery

Gallery theo **slide30 — PhotoGalleryLayout.jsx & Native HTML5 dialog**. URL `photoId` là nguồn trạng thái modal; dùng React Router useSearchParams, native dialog, focus ban đầu/return focus và lịch sử browser.

Đây là demo frontend độc lập với 8 ảnh cục bộ. Trong bộ hình chỉ có contract frontend cho HW3; không có yêu cầu backend, upload hoặc dịch vụ gallery thật. Không cần `.env`, MongoDB, API key, login hoặc bật HW1/HW2.

## Chạy frontend/demo

Cần Node.js 22.12+ hoặc 24+, npm và browser hiện đại hỗ trợ `dialog.showModal()`. Dependencies đã cài trong workspace; chạy `npm.cmd ci` nếu mới clone/chưa có `node_modules`.

```powershell
cd E:\report\web\lab\lab4\hw\hw3
# Chỉ khi cần cài dependencies:
npm.cmd ci
npm.cmd run demo
```

Mở **http://127.0.0.1:5176/** hoặc URL Vite in ra. `npm.cmd run dev` có cùng chức năng với demo. Nếu cổng bận, Vite có thể chọn cổng khác; dùng `npm.cmd run demo -- --port 5177 --strictPort` để chỉ định.

Không có lệnh backend cho HW3 vì không có backend trong contract ảnh đã cung cấp. Ảnh/photo metadata lưu trong source nên demo không cần mạng sau khi cài dependencies. Nhãn **DEMO · 8 ảnh mẫu lưu cục bộ** hiển thị trong trang.

## Kịch bản demo

1. Mở grid, dùng Tab tới một thumbnail và Enter/Space hoặc click để xem lớn. Focus ban đầu đặt vào nút đóng, không giữ ở nền.
2. Quan sát URL có `?photoId=1015`. Copy URL hoặc mở trực tiếp `http://127.0.0.1:5176/?photoId=1015` để vào đúng ảnh.
3. Dùng nút trước/sau hoặc `←`/`→` trong modal để duyệt toàn bộ 8 ảnh; vòng qua đầu/cuối. Metadata, credit và URL đổi theo ảnh.
4. Dùng nút **Đóng ảnh**, `Escape` hoặc click ngoài bounds dialog để đóng. Click nội dung ảnh không đóng. URL bỏ `photoId` và giữ query khác; focus trở về thumbnail ban đầu.
5. Mở từ deep link hoặc dùng filter làm thumbnail gốc không còn trong DOM: focus fallback về heading chính khi đóng.
6. Mở từ grid rồi dùng Back để đóng và Forward để mở lại. Khi đổi ảnh trong viewer, URL dùng replace; không tạo một history entry cho mỗi ảnh.
7. Tìm `thac`, tên tác giả hoặc chọn chủ đề để thử filter. Thử từ khóa không tồn tại rồi **Xóa bộ lọc**. Tìm kiếm tiếng Việt không cần dấu.
8. Mở `?photoId=missing` để xem trạng thái ID không tồn tại; vẫn có thể đóng và tiếp tục dùng gallery.

Browser thật/focus trap/top layer chưa được kiểm tra trong phiên này vì công cụ browser không kết nối được; checklist trên là hướng dẫn demo thủ công, không phải log đã quan sát trên browser.

## URL và semantics history

| Query | Ý nghĩa |
| --- | --- |
| `photoId=1015` | Mở ảnh theo ID có sẵn; cả ID rỗng/lạ đều hiện thông báo trong dialog |
| `q=thac` | Search tên ảnh, tác giả, mô tả, tags |
| `collection=landscape` | Lọc chủ đề; còn có architecture, wildlife, details; bỏ query để xem tất cả |

Mở từ grid push history; nút trước/sau replace; đóng bằng UI replace và chỉ xóa photoId. Filter/search replace và bỏ photoId. Query khác được giữ nguyên; không mutate trực tiếp URLSearchParams hiện tại. Sau khi đóng bằng UI, Forward không có nhiệm vụ khôi phục ảnh vừa bị replace; Back/Forward vẫn phản ánh đúng các entry còn trong browser history.

Filter chỉ áp dụng cho grid. Viewer luôn duyệt toàn bộ bộ sưu tập và ghi rõ điều này. Một deep link vẫn mở đúng ảnh dù filter hiện tại không bao gồm nó. URL là source of truth; không lưu thêm selectedPhoto/open state hoặc lưu selection vào localStorage.

## Source và ảnh mẫu

- `src/PhotoGalleryLayout.jsx`: URL, grid/filter và native dialog lifecycle.
- `src/components/PhotoDialog.jsx`: viewer, metadata, Escape/backdrop/arrow controls.
- `src/components/PhotoImage.jsx`: ảnh local và fallback lỗi tải.
- `src/data/photos.js`, `photo-sources.json`: caption demo và provenance.
- `src/gallery.js`: helper filter/query thuần.
- `public/photos/`: 8 JPEG 1000×750, có sẵn cả trong production build.
- `src/main.jsx`: BrowserRouter, gallery route `/`, not-found route.

Ảnh từ Unsplash qua Lorem Picsum; tác giả/link gốc được ghi trên UI và [PHOTO_CREDITS.md](PHOTO_CREDITS.md). Tên ảnh và mô tả tiếng Việt do demo đặt sau khi xem ảnh, không khẳng định địa điểm/ngày chụp. Không tải font hoặc ảnh từ dịch vụ ngoài lúc mở app.

## Responsive và accessibility

Grid 3 cột desktop, 2 cột tablet, 1 cột dưới431px; hero/modal chuyển bố cục trên mobile. Modal có chiều cao giới hạn theo viewport, scroll nội bộ, close toolbar sticky và ảnh object-fit contain. Controls từ44px, focus ring, alt text, labels, skip link, reduced motion, body scroll lock qua CSS khi native dialog mở.

Native showModal cung cấp modal/top layer và cơ chế focus của browser. Code đồng bộ URL khi cancel/close, đặt focus ban đầu và trả focus; phân biệt close event cũ khi selection đã đổi. Không dựng div giả modal, không chặn phím toàn cục hoặc quản lý selection bằng state sao chép.

Mục tiêu focus management theo slide không đồng nghĩa đã chứng nhận WCAG2.2AA toàn diện. **NOT VERIFIED:** native focus trap, nền inert/top layer, screenshot responsive, scroll/zoom200%, bàn phím/touch và console trong browser thật.

## Test, build và preview

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Kết quả thực hiện: **11 tests / 2 files PASS**, **production build PASS**. Có 9 UI/lifecycle tests và2 helper tests: deep link, giữ query khác, Escape/return focus, Back/Forward, next/previous, stale/native close event, empty/filter, backdrop, fallback focus và lỗi ảnh. jsdom polyfill showModal/close để kiểm tra lifecycle; không mô phỏng focus trap/top layer thực sự.

Dev smoke: 14 URL gồm root/deep links/modules/CSS/8 JPEG đều200, header JPEG hợp lệ, file ảnh local và bản build khớp bytes; CSS parse120 rules. Assets đã xem qua contact sheet để viết alt/description; chưa xem giao diện trong browser.

Preview phục vụ `dist`, dùng URL preview in ra (mặc định thường4173). Khi đưa lên hosting cần SPA fallback về index.html cho route không phải static asset; chưa deploy trong phạm vi bài.

## Tình trạng bàn giao

Đã tạo ba tài liệu trước code, triển khai source/dependencies/demo và cập nhật bằng chứng trong [TASK_DECOMPOSITION.md](TASK_DECOMPOSITION.md), [PROJECT_RULES.md](PROJECT_RULES.md), [AI_AUDIT.md](AI_AUDIT.md). Không có checklist HW3 khác ngoài slide30 trong bộ hình đã gửi.

HW1/HW2 giữ nguyên trong giai đoạn làm HW3. Người dùng đã yêu cầu commit riêng HW3 theo nhóm task trong lượt bàn giao; không push. Test/build giữ bằng chứng thực tế ở trên, không chạy lại chỉ vì cập nhật tài liệu hoặc commit.
