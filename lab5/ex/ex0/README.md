# Lab 5 — Bài 0 / Sprint 1

Evidence Archive là dashboard React cho bộ clip demo Himass và TanVuu. Project minh họa pure `useReducer`, tách state/dispatch context, theme toggle, cùng pagination được tính trực tiếp trong render.

## Chạy project

Yêu cầu Node.js tương thích Vite 8 (Node 20.19+ hoặc 22.12+).

```powershell
npm.cmd install
npm.cmd run dev
```

Mở địa chỉ local do Vite in ra. Các nút đầu trang lọc toàn bộ/Himass/TanVuu; hai nút mũi tên đổi trang; nút Switch theme đổi dark/light.

## Kiểm tra

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

`EvidenceGrid` chỉ lấy slice từ `clips`, `page`, `pageSize` trong render; không lưu mảng đã cắt và không dùng effect đồng bộ pagination. Dữ liệu tĩnh trong `src/data/evidenceClips.js` là fixture minh họa, không phải bằng chứng giải đấu có thật.

## Phạm vi

Bao gồm Exercise 0.1, 0.2 và dashboard Sprint 1. Các yêu cầu reels autoplay, backend endorsement, realtime và WebMCP thuộc bài sau.
