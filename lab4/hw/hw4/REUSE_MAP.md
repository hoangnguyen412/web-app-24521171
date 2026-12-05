# HW4 — Source reuse and slide traceability

## Snapshot sources

- HW1 swipe snapshot: source hiện có sau commit `3fd75d6` (implementation từ `bc7a5ad`/`fc4ddb9`).
- HW2 tribunal snapshot: `924ebd5` (foundation/backend `d14d4c2`, portal `7f9a01c`).
- HW3 gallery đã chốt riêng bằng `a670db7`, `f917ef6`, `5d315e2`, `b64e4b9` trước khi tạo HW4; không copy gallery vào HW4.
- Chỉ copy file source cần dùng, không copy node_modules/dist/.env/cache hoặc import runtime xuyên sang bài cũ.

| Source cũ | Bản HW4 | Điều chỉnh tích hợp |
| --- | --- | --- |
| hw1/src/SwipeDeck, deck, api, demo, mode | src/swipe/ | Import fixture nội bộ; namespace HW4; nhãn slide31–32 |
| hw1/shared/profiles | shared/swipe/profiles.js | Giữ nguyên5 hồ sơ hư cấu |
| hw1/server/app,models | server/swipe/ | Giữ endpoints/parser/errors; UUID bắt buộc string để validation400 đúng kiểu |
| hw1/src/styles | src/swipe/styles.css | Prefix toàn bộ selectors `.hw4-swipe` |
| hw2/src/FairPlayAppealPortal, components, form, hooks, api | src/appeals/ | Sửa relative imports, namespace local/session, nhãn HW4/slide33 |
| hw2/shared/ | shared/appeals/ | Giữ fixture, matrix và validation |
| hw2/server/app,models | server/appeals/ | Sửa đường import shared do tăng độ sâu thư mục |
| hw2/src/styles | src/appeals/styles.css | Prefix toàn bộ selectors `.hw4-appeals` |
| hw1/hw2 unit/UI/demo/API tests | src modules, shared/appeals, server/*.test.js | Sửa imports/namespace, chạy lại trong HW4; API tests trỏ combined root app |

Các file mới phục vụ integration: `src/App.jsx`, `main.jsx`, `shell.css`; `server/app.js`, `index.js`, `seed.js`; `scripts/scope-styles.mjs`; frontend/API/style integration tests; cấu hình/dependencies/tài liệu riêng HW4.

## Traceability đúng nội dung slide

| Contract | Implementation HW4 | Bằng chứng |
| --- | --- | --- |
| Slide31: ArrowLeft/Right/Up, Backspace | src/swipe/SwipeDeck.jsx | SwipeDeck.test.jsx |
| Slide31: pointer, >50px | src/swipe/SwipeDeck.jsx + deck.js | Gesture/unit/pointer tests |
| Slide31: LIFO và derived asymmetric score | deriveDeck + history.slice(0,-1) | deck.test.js, UI undo và server LIFO tests |
| Slide32: env URI guard, major8/no deprecated flags | server/connect.js + package.json | URI guard test, installed mongoose8.24.12 |
| Slide32: async GET profiles lean / POST swipe201/400 | server/swipe/app.js | API regression và actual HTTP smoke |
| Slide33: Himass/TanVuu dossier routes | src/appeals/FairPlayAppealPortal.jsx | Portal regression và root integration deep route |
| Slide33: derived matrix useMemo | src/appeals/components/DossierView.jsx | Shared matrix + route tests |
| Slide33: visibilitychange/server-clock absolute SLA | src/appeals/hooks/useAppealSlaTimer.js | Fake clock/visible resync/cleanup tests |

Form validation, appeal persistence, demo reset và matrix formula là lựa chọn đã tồn tại ở HW2 và được giữ lại để phần FairPlay chạy đủ luồng. Không khẳng định chúng là yêu cầu chi tiết mới của slide33. Mọi case facts đều là mô phỏng.

## Isolation

- Port5177/3004 và DB ví dụ `lab4_hw4` khác bài cũ; dùng đúng URI này để tránh tự trỏ sang DB của bài trước.
- LocalStorage keys: `lab4-hw4-swipe-session`, `lab4-hw4-swipe-demo-history:<sessionId>`, `lab4-hw4-appeals-session`, `lab4-hw4-appeals-demo-v1`.
- Reset demo swipe chỉ xóa history phiên swipe; reset appeals xóa namespace demo appeals và tạo lại deadlines. Không xóa dữ liệu ba bài trước.
- Một SPA/backend là lựa chọn đóng gói để dễ demo, không phải tính năng nghiệp vụ bổ sung.
