# WBS — Lab 5 Bài 0 / Sprint 1

**Trạng thái: chức năng chính đã triển khai.** Profiler, kiểm tra trình duyệt thực tế và commits được miễn theo chỉ đạo mới nhất của người dùng.

| Task | Kết quả | Bằng chứng / ghi chú |
|---|---|---|
| T0 Rules và phân tích Lab 4 | DONE | Rules và migration analysis được giữ, bỏ nội dung cấm triển khai/chờ chỉ thị. |
| T1 Nền project | DONE | React/Vite/Vitest; `npm install` đã hoàn tất trong môi trường người dùng; scripts dev/test/lint/build. |
| T2 Pure reducer và split context | DONE | `appReducer` xử lý theme/tab; AppStateContext và AppDispatchContext tách riêng, dispatch truyền trực tiếp. |
| T3 Theme và render boundary | DONE | ThemeToggle dispatch-only, memoized; đổi trang là state local trong EvidencePage, không làm App/ThemeToggle render do page shift theo cấu trúc cây. Dataset đồng bộ ngoài reducer. Profiler không chạy theo chỉ đạo miễn. |
| T4 Evidence pagination | DONE | totalPages/startIdx/visibleItems tính trong render; `_id` làm key; 6 clip/trang; test empty và pageSize lỗi. |
| T5 Dashboard responsive | DONE (CSS/source) | Shell evidence Himass/TanVuu, theme tokens, 100dvh, container queries, nút phân trang 44px. Browser responsive chưa kiểm thủ công. |
| T6 Test/lint/build | DONE | Vitest 3 files/6 tests pass; ESLint 0 errors, 4 Fast Refresh warnings; Vite production build pass. |
| T7 Profiler/Git | SKIPPED | Người dùng yêu cầu bỏ qua Profiler, commit và warning; không tạo commit. |

Lệnh xác nhận gần nhất: `npm.cmd test` — 6/6 passed. Trước đó `npm.cmd run lint` có 0 lỗi và 4 warnings; `npm.cmd run build` thành công. Do lần sửa gần nhất chỉ thêm cleanup test, không thay production source, kết quả lint/build trước sửa vẫn áp dụng cho source app hiện tại; test được chạy lại sau sửa. Chưa xác nhận browser thật hoặc React DevTools Profiler.
