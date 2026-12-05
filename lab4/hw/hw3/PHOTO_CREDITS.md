# Photo credits — Stillframe HW3 demo

8 ảnh mẫu đã tải về `public/photos` ngày 2026-12-05 qua [Lorem Picsum](https://picsum.photos/). Metadata tác giả và link gốc lấy từ `/id/<id>/info`, lưu nguyên trong `src/data/photo-sources.json`.

Nguồn gốc ảnh: Unsplash. Xem [Unsplash License](https://unsplash.com/license) và [hướng dẫn sử dụng ảnh của Unsplash](https://help.unsplash.com/en/articles/2612315-can-i-use-unsplash-images-for-personal-or-commercial-projects). Ảnh dùng trong bài gallery học tập; không bán ảnh hoặc xây dựng dịch vụ phân phối stock.

| ID / file local | Tác giả theo metadata | Ảnh gốc |
| --- | --- | --- |
| 1015.jpg | Alexey Topolyanskiy | [Unsplash](https://unsplash.com/photos/-oWyJoSqBRM) |
| 1016.jpg | Philippe Wuyts | [Unsplash](https://unsplash.com/photos/_h7aBovKia4) |
| 1018.jpg | Andrew Ridley | [Unsplash](https://unsplash.com/photos/Kt5hRENuotI) |
| 1039.jpg | Andrew Coelho | [Unsplash](https://unsplash.com/photos/VB-w_3dnyvI) |
| 1040.jpg | Rachel Davis | [Unsplash](https://unsplash.com/photos/tn2rBnvIl9I) |
| 1067.jpg | Kevin Young | [Unsplash](https://unsplash.com/photos/-icmOdYWXuQ) |
| 1074.jpg | Samuel Scrimshaw | [Unsplash](https://unsplash.com/photos/sseiVD2XsOk) |
| 1080.jpg | veeterzy | [Unsplash](https://unsplash.com/photos/OJJIaFZOeX4) |

File demo là bản JPEG crop/resize 1000×750 do endpoint `https://picsum.photos/id/<id>/1000/750.jpg` cung cấp. Kích thước ảnh gốc khác và được hiển thị riêng trong modal. Tên ảnh, mô tả tiếng Việt, tags và bộ sưu tập trong `photos.js` do demo đặt sau khi xem ảnh, không phải caption hoặc địa điểm do tác giả xác nhận. Không gán địa điểm/ngày chụp chưa được kiểm chứng.

Mọi file đã có trong source; runtime không gọi Picsum/Unsplash. Link credit chỉ mở trang gốc khi người dùng chọn. Contact sheet trong `.verification/` chỉ phục vụ kiểm tra assets và không thay screenshot giao diện browser.
