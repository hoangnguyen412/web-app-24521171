# HW4 — Task Decomposition

| ID | Nhóm task / acceptance | Trạng thái |
| --- | --- | --- |
| T01 | Đọc6 hình, đối chiếu source cũ, ghi interpretation/traceability, tạo3 tài liệu trước source | DONE |
| T02 | Snapshot shared data/dependencies/models/APIs vào HW4, URI guard/Mongoose8, seed/server chung | DONE |
| T03 | Tái sử dụng SwipeDeck/input/LIFO/score/demo, đổi namespaces và imports | DONE |
| T04 | Tái sử dụng FairPlay/routes/matrix/Context/SLA/demo, đổi namespaces/imports | DONE |
| T05 | Shell routes hai module, query mode, CSS isolation, responsive | DONE về source; visual browser chưa xác minh |
| T06 | Regression copied tests và integration app/API, DB tạm thật, namespace/style checks | DONE — 39 tests / 13 files PASS |
| T07 | Production build và HTTP smoke frontend/backend nếu có thể | DONE — build PASS; frontend11 URL200; actual seed/startup + GET200/POST201 trên MongoDB tạm |
| T08 | Browser desktop/mobile/input/visibility/console | NOT VERIFIED — native pipe/browser host unavailable |
| T09 | README, provenance, audit trạng thái thực; kiểm tra không đổi HW1–3 | DONE |
| T10 | Commit riêng HW4 theo nhóm task, không push | DONE — 4 nhóm commit dưới đây |

## Nhóm commit bàn giao

| Nhóm | Task | Subject |
| --- | --- | --- |
| Interpretation | T01 | dcdf62e — docs(hw4): map overlapping slide contracts to reused modules |
| Data/backend | T02 | 69cc24a — feat(hw4): compose independent swipe and appeal APIs |
| App/modules | T03–T05 | eaa9c97 — feat(hw4): integrate swipe and fair-play demo routes |
| Verification/handover | T06–T10 | test(hw4): verify integrated contracts and record delivery |

Không có checklist HW4 khác trong hình; đây là bản độc lập đáp ứng slide31–33 đã trùng HW1/HW2, không phải mở rộng nghiệp vụ. Không giả TDD red cho source tái sử dụng. Không chạy lại test/build HW1–3.

## Bằng chứng cuối

- Tái sử dụng27 tests frontend/logic/shared,8 API regression tests; thêm2 SPA/namespace tests,1 CSS isolation và1 combined API/DB test: tổng39 PASS.
- Build Vite8.4.1 PASS,38 modules. Không lặp lại khi chỉ chỉnh tài liệu/commit.
- Demo đang phục vụ tại `http://127.0.0.1:5177/`, root chuyển swipe, dossier deep routes có source đầy đủ.
- Smoke backend chạy đúng `server/seed.js` rồi `server/index.js` với URI/port tạm: 5 profiles,2 dossiers; GET profiles/dossiers/time200; POST swipe/appeals201. Tiến trình do smoke tạo và DB tạm đã dọn, không chạm DB người dùng.
- API/clock/timer tự động PASS không thay browser tab/input/responsive. Browser và MongoDB/Atlas người dùng giữ NOT VERIFIED.
- HW3 đã commit riêng `a670db7`, `f917ef6`, `5d315e2`, `b64e4b9`; không push. Không đổi HW1–3 trong phần HW4.
- Hash commit cuối có thể tra bằng `git log --oneline -- lab4/hw/hw4`; không tự ghi hash dự đoán vào chính commit đang tạo.
