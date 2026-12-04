# Project Rules â€” Lab 5, BÃ i 0 (0.1 + 0.2 + Sprint 1)

## 1. Pháº¡m vi vÃ  nguá»“n yÃªu cáº§u

- Ãp dá»¥ng cho `lab5/ex/ex0/`. Hiá»‡n chá»‰ chuáº©n bá»‹ tÃ i liá»‡u; chÆ°a táº¡o app, chÃ©p source, cÃ i dependency hay triá»ƒn khai chá»©c nÄƒng.
- Nguá»“n chÃ­nh thá»©c trong phiÃªn nÃ y: áº£nh Exercise 0.1, Exercise 0.2 vÃ  Sprint 1 do ngÆ°á»i dÃ¹ng cung cáº¥p. CÃ¡c tÃªn React 3/6/7/8 trÃªn áº£nh lÃ  tham chiáº¿u bÃ i legacy, khÃ´ng pháº£i chá»‰ dáº«n háº¡ phiÃªn báº£n React.
- Tin nháº¯n cÃ³ tá»•ng cá»™ng 11 áº£nh. TÃ¡m áº£nh cÃ²n láº¡i mÃ´ táº£ Exercise 1.1â€“3.2 vÃ  Sprint 2â€“3; chá»‰ dÃ¹ng Ä‘á»ƒ nháº­n diá»‡n hÆ°á»›ng má»Ÿ rá»™ng, khÃ´ng Ä‘Æ°a thÃ nh Ä‘iá»u kiá»‡n hoÃ n thÃ nh BÃ i 0.
- Bá»‘i cáº£nh â€œ#JusticeForHimassTanVuuâ€, lá»‡nh cáº¥m KRAFTON vÃ  sá»‘ liá»‡u giáº£i Ä‘áº¥u lÃ  storyline cá»§a Ä‘á». KhÃ´ng coi lÃ  thÃ´ng tin thá»±c táº¿ Ä‘Ã£ xÃ¡c minh; dá»¯ liá»‡u tá»± táº¡o pháº£i ghi lÃ  demo.
- PhÃ¢n biá»‡t **yÃªu cáº§u tá»« áº£nh**, **máº«u minh há»a trÃªn áº£nh** vÃ  **lá»±a chá»n triá»ƒn khai**. KhÃ´ng tá»± biáº¿n route, sá»‘ card, breakpoint hoáº·c schema Ä‘á» xuáº¥t thÃ nh yÃªu cáº§u giáº£ng viÃªn.

## 2. YÃªu cáº§u tá»« áº£nh vÃ  tiÃªu chÃ­ nghiá»‡m thu

| ID | Nguá»“n | YÃªu cáº§u | CÃ¡ch kiá»ƒm tra khi triá»ƒn khai |
|---|---|---|---|
| R01 | 0.1 | DÃ¹ng `useReducer` vÃ  `appReducer(state, action)` thuáº§n | CÃ¹ng input cho cÃ¹ng output; khÃ´ng mutate state/action, DOM, storage, network hoáº·c log trong reducer |
| R02 | 0.1 | TÃ¡ch `AppStateContext` vÃ  `AppDispatchContext` trong `AppProvider.jsx` | State provider nháº­n state; dispatch provider nháº­n trá»±c tiáº¿p dispatch; consumer chá»‰ Ä‘Äƒng kÃ½ pháº§n cáº§n dÃ¹ng |
| R03 | 0.1 | Sá»­a JSX `class` thÃ nh `className`, sá»­a logic Ä‘áº£o theme qua `dataset.theme`, bá» side effect trong reducer | RÃ  source vÃ  thá»­ dark â†’ light â†’ dark; xÃ¡c nháº­n DOM Ä‘á»“ng bá»™ vá»›i state, reducer khÃ´ng sá»­a DOM |
| R04 | 0.2 | Pagination lÃ  derived state, khÃ´ng lÆ°u máº£ng slice qua effect phá»¥ | TÃ­nh `totalPages`, `startIdx`, `visibleItems` trong render; khÃ´ng cÃ³ state/effect chá»‰ Ä‘á»ƒ Ä‘á»“ng bá»™ cÃ¡c giÃ¡ trá»‹ nÃ y |
| R05 | 0.2 | Khá»Ÿi táº¡o state máº£ng Ä‘Ãºng náº¿u dÃ¹ng `useState`; danh sÃ¡ch dÃ¹ng `key={clip._id}` | KhÃ´ng khá»Ÿi táº¡o nháº§m hÃ m thay vÃ¬ máº£ng; `_id` á»•n Ä‘á»‹nh, duy nháº¥t; khÃ´ng dÃ¹ng index/random key |
| R06 | 0.2 | Loáº¡i layout cá»©ng 800px, dÃ¹ng `100dvh`, CSS `@container` vÃ  vÃ¹ng cháº¡m 44Ã—44px | Browser: thay chiá»u rá»™ng container Ä‘á»™c láº­p viewport; mobile khÃ´ng trÃ n ngang; Ä‘o vÃ¹ng cháº¡m Ä‘iá»u khiá»ƒn |
| R07 | Sprint 1 | TÃ­ch há»£p AppProvider vÃ  EvidenceGrid vÃ o responsive evidence dashboard shell cho Himass & TanVuu | Giao diá»‡n shell, theme, evidence cards vÃ  Ä‘iá»u khiá»ƒn trang hoáº¡t Ä‘á»™ng cÃ¹ng nhau |
| R08 | Sprint 1 | Tá»‘i thiá»ƒu 2 atomic Git commits | Khi ngÆ°á»i dÃ¹ng yÃªu cáº§u commit, ghi nháº­n Ã­t nháº¥t 2 commit tÃ¡ch scope; khÃ´ng táº¡o commit rá»—ng Ä‘á»ƒ Ä‘á»§ sá»‘ |
| R09 | Sprint 1 | React DevTools Profiler chá»©ng minh ThemeToggle khÃ´ng render láº¡i khi Ä‘á»•i trang | Ghi profile sau mount, Ä‘á»•i trang nhiá»u láº§n, lÆ°u báº±ng chá»©ng ThemeToggle khÃ´ng tham gia render do page shift |

Máº«u áº£nh 0.1 dÃ¹ng state ban Ä‘áº§u `{ theme: 'dark', activeTab: 'reels' }`, hai context khá»Ÿi táº¡o `null` vÃ  provider lá»“ng nhau. Máº«u 0.2 cÃ³ `EvidenceGrid({ clips, page, pageSize = 6 })`, `Math.ceil(clips.length / pageSize) || 1` vÃ  `clips.slice(startIdx, startIdx + pageSize)`. DÃ¹ng cÃ¡c máº«u nÃ y lÃ m Ä‘iá»ƒm xuáº¥t phÃ¡t Ä‘á»ƒ dá»… Ä‘á»‘i chiáº¿u; action names, ná»™i dung tab vÃ  schema card chi tiáº¿t lÃ  lá»±a chá»n triá»ƒn khai.

R03 lÃ  checklist sá»­a/Ä‘á» phÃ²ng lá»—i legacy. Source Lab 4 Ä‘Ã£ Ä‘á»c dÃ¹ng `className`, chÆ°a cÃ³ theme/reducer; khÃ´ng Ä‘Æ°á»£c bÃ¡o Ä‘Ã£ sá»­a má»™t lá»—i khÃ´ng tá»“n táº¡i. R05 khÃ´ng báº¯t buá»™c má»i máº£ng pháº£i trá»Ÿ thÃ nh state: fixture tÄ©nh cÃ³ thá»ƒ lÃ  module constant; chá»‰ máº£ng cáº§n thay Ä‘á»•i má»›i cáº§n state.

## 3. Stack vÃ  nguyÃªn táº¯c tÃ¡i sá»­ dá»¥ng

- Lá»±a chá»n cá»§a project: React + JavaScript (`.jsx`/`.js`), Vite, CSS thuáº§n, Vitest + React Testing Library + jsdom, káº¿ thá»«a cáº¥u hÃ¬nh há»¯u Ã­ch tá»« `lab4/ex/ex3/`. ÄÃ¢y lÃ  lá»±a chá»n tÃ¡i sá»­ dá»¥ng, khÃ´ng pháº£i rÃ ng buá»™c ngÃ´n ngá»¯ tá»« áº£nh.
- Giá»¯ cÃ¡c phiÃªn báº£n dependency Ä‘ang dÃ¹ng lÃ m Ä‘iá»ƒm xuáº¥t phÃ¡t; khÃ´ng Ä‘á»•i major hoáº·c cÃ i láº¡i cáº£ stack chá»‰ vÃ¬ tÃªn bÃ i legacy. PhiÃªn báº£n trong manifest khÃ´ng chá»©ng minh phiÃªn báº£n Ä‘Ã£ cÃ i/cháº¡y Ä‘Æ°á»£c.
- Æ¯u tiÃªn React built-ins; BÃ i 0 khÃ´ng cáº§n Redux, thÆ° viá»‡n pagination, UI framework, backend má»›i hay database.
- Giá»¯ nguyÃªn cÃ¡c bÃ i Lab 4 vÃ  thÆ° má»¥c bÃ i khÃ¡c. Khi Ä‘Æ°á»£c yÃªu cáº§u triá»ƒn khai, chÃ©p chá»n lá»c sang Ex0; khÃ´ng refactor ngÆ°á»£c source cÅ©.
- KhÃ´ng chÃ©p `node_modules`, `dist`, coverage, cache, `.git`, secrets hoáº·c `.env`. Kiá»ƒm tra lockfile khá»›p manifest sau khi chÃ©p chá»n lá»c.
- TÃ¡i sá»­ dá»¥ng reset, flex shell, spacing, focus styles, semantic HTML vÃ  test setup; thay ná»™i dung People báº±ng evidence. KhÃ´ng kÃ©o toÃ n bá»™ People/Form/Forum/server vÃ o app má»›i khi khÃ´ng dÃ¹ng.
- Dá»¯ liá»‡u clip Sprint 1 cÃ³ thá»ƒ lÃ  fixture cá»¥c bá»™ (lá»±a chá»n Ä‘á» xuáº¥t); chÆ°a cáº§n MongoDB/Pusher/Firebase.

## 4. Kiáº¿n trÃºc state vÃ  render

- `AppProvider` sá»Ÿ há»¯u global UI state (`theme`, `activeTab` theo máº«u). Reducer chá»‰ quyáº¿t Ä‘á»‹nh state má»›i theo action, cáº­p nháº­t immutable.
- Dispatch context nháº­n `dispatch`, khÃ´ng nháº­n object bá»c má»›i nhÆ° `{ dispatch }`. KhÃ´ng Ä‘Æ°a state vÃ o dispatch context.
- Consumer chá»‰ phÃ¡t action, vÃ­ dá»¥ ThemeToggle dáº¡ng nÃºt â€œÄ‘á»•i giao diá»‡nâ€, chá»‰ Ä‘á»c dispatch. Náº¿u cáº§n nhÃ£n/theme hiá»‡n táº¡i, pháº£i thiáº¿t káº¿ consumer boundary rÃµ rÃ ng vÃ  váº«n Ä‘o page shift.
- State `page` thuá»™c vÃ¹ng evidence, náº±m dÆ°á»›i/cáº¡nh vÃ¹ng Ä‘iá»u khiá»ƒn theme trong cÃ¢y component, khÃ´ng Ä‘áº·t á»Ÿ ancestor khiáº¿n ThemeToggle render láº¡i. Dá»¯ liá»‡u clips cÅ©ng khÃ´ng cáº§n Ä‘Æ°a vÃ o global UI context khi chÆ°a cÃ³ nhu cáº§u chia sáº».
- Split context ngÄƒn cáº­p nháº­t qua subscription state Ä‘á»‘i vá»›i dispatch-only consumer; nÃ³ khÃ´ng tá»± cháº·n render lan tá»« parent. KhÃ´ng há»©a â€œtoÃ n bá»™ subtree khÃ´ng render láº¡iâ€.
- Chá»‰ bá»• sung memoization khi cÃ³ nguyÃªn nhÃ¢n render cá»¥ thá»ƒ; khÃ´ng dÃ¹ng `React.memo` Ä‘á»ƒ che kiáº¿n trÃºc state chÆ°a Ä‘Ãºng.
- Theme state lÃ  nguá»“n dá»¯ liá»‡u duy nháº¥t. Äá»“ng bá»™ `document.documentElement.dataset.theme` á»Ÿ adapter/effect phá»¥ thuá»™c `theme`, bÃªn ngoÃ i reducer. Cho phÃ©p effect nÃ y vÃ¬ Ä‘á»“ng bá»™ DOM lÃ  side effect thá»±c sá»±.
- â€œZero-useEffectâ€ trong BÃ i 0 Ã¡p dá»¥ng cho derived state, Ä‘áº·c biá»‡t pagination; khÃ´ng cáº¥m má»i effect Ä‘á»“ng bá»™ há»‡ thá»‘ng ngoÃ i React.
- Chá»‰ giá»¯ `page` vÃ  dá»¯ liá»‡u nguá»“n cáº§n thay Ä‘á»•i; tÃ­nh page count vÃ  slice khi render. DÃ¹ng `useMemo` chá»‰ khi cáº§n tá»‘i Æ°u, khÃ´ng Ä‘á»ƒ Ä‘áº£m báº£o tÃ­nh Ä‘Ãºng.
- Lá»±a chá»n bá»• sung: `page` báº¯t Ä‘áº§u tá»« 1, `pageSize` lÃ  sá»‘ nguyÃªn dÆ°Æ¡ng, giá»¯ trang hiá»‡u dá»¥ng trong `[1, totalPages]`; dá»¯ liá»‡u rá»—ng cÃ³ 1 trang vÃ  0 card. Reset trang trong event thay Ä‘á»•i bá»™ lá»c hoáº·c derive trang há»£p lá»‡; khÃ´ng thÃªm effect Ä‘á»“ng bá»™ slice. Ghi rÃµ policy trÆ°á»›c khi code.

## 5. Cáº¥u trÃºc dá»± kiáº¿n

**Hiá»‡n táº¡i chá»‰ cÃ³ ba file Markdown dÆ°á»›i Ä‘Ã¢y.** CÃ¢y source sau lÃ  Ä‘á» xuáº¥t cho lÆ°á»£t triá»ƒn khai sau, chÆ°a tá»“n táº¡i:

```text
lab5/ex/ex0/
â”œâ”€â”€ project-rules.md
â”œâ”€â”€ TASK_DECOMPOSITION.md
â”œâ”€â”€ LAB4_MIGRATION_ANALYSIS.md
â”œâ”€â”€ package.json                 # káº¿ thá»«a/chá»‰nh tÃªn tá»« Ex3 khi triá»ƒn khai
â”œâ”€â”€ package-lock.json
â”œâ”€â”€ vite.config.js               # giá»¯ test setup há»¯u Ã­ch
â”œâ”€â”€ index.html                   # cáº­p nháº­t title, lang theo ná»™i dung app
â”œâ”€â”€ .gitignore
â””â”€â”€ src/
    â”œâ”€â”€ main.jsx                 # StrictMode, mount AppProvider/App
    â”œâ”€â”€ App.jsx                  # ghÃ©p shell, khÃ´ng sá»Ÿ há»¯u page state
    â”œâ”€â”€ App.css                  # reset, theme tokens, 100dvh, @container
    â”œâ”€â”€ context/
    â”‚   â”œâ”€â”€ AppProvider.jsx      # hai context, provider vÃ  consumer hooks
    â”‚   â”œâ”€â”€ appReducer.js        # reducer + initial state
    â”‚   â””â”€â”€ appReducer.test.js
    â”œâ”€â”€ components/
    â”‚   â”œâ”€â”€ DashboardShell.jsx   # header/nav/main/footer
    â”‚   â”œâ”€â”€ ThemeToggle.jsx      # dispatch-only náº¿u khÃ´ng cáº§n Ä‘á»c state
    â”‚   â”œâ”€â”€ EvidenceGrid.jsx     # nháº­n clips/page/pageSize, derive slice
    â”‚   â”œâ”€â”€ EvidenceCard.jsx
    â”‚   â””â”€â”€ Pagination.jsx       # nÃºt native, nhÃ£n rÃµ, disabled á»Ÿ biÃªn
    â”œâ”€â”€ pages/
    â”‚   â””â”€â”€ EvidencePage.jsx     # sá»Ÿ há»¯u page; truyá»n props cho grid/control
    â”œâ”€â”€ data/
    â”‚   â””â”€â”€ evidenceClips.js     # fixture demo, _id á»•n Ä‘á»‹nh
    â””â”€â”€ ...test.jsx              # provider, theme, pagination, integration
```

Router lÃ  lá»±a chá»n: giá»¯ náº¿u cáº§n URL/deep link cá»¥ thá»ƒ; náº¿u shell chá»‰ cÃ³ tab cá»¥c bá»™ thÃ¬ khÃ´ng cáº§n chÃ©p route People hoáº·c giá»¯ dependency router khÃ´ng dÃ¹ng. KhÃ´ng cÃ³ `server/` trong pháº¡m vi BÃ i 0.

## 6. CSS vÃ  accessibility

- Giá»¯ shell theo flex, dÃ¹ng `min-height: 100dvh`; khÃ´ng Ã¡p chiá»u rá»™ng cá»‘ Ä‘á»‹nh 800px. CÃ³ thá»ƒ giá»¯ max-width linh hoáº¡t vÃ  fallback `100vh` trÆ°á»›c `100dvh`.
- Khai bÃ¡o container cÃ³ tÃªn/`container-type: inline-size` á»Ÿ pháº§n bá»c; `@container` Ä‘iá»u chá»‰nh grid con theo chiá»u rá»™ng thá»±c cá»§a vÃ¹ng evidence, khÃ´ng chá»‰ dÃ¹ng viewport media query.
- Button/link tÆ°Æ¡ng tÃ¡c tá»‘i thiá»ƒu 44Ã—44 CSS px theo Ä‘á»; kiá»ƒm tra kÃ­ch thÆ°á»›c thá»±c, khÃ´ng suy tá»« padding.
- DÃ¹ng button native, `type="button"`, nhÃ£n truy cáº­p Ä‘Æ°á»£c, focus-visible, tráº¡ng thÃ¡i disabled; giá»¯ keyboard navigation vÃ  semantic landmarks cá»§a Lab 4.
- Theme dÃ¹ng CSS custom properties thay mÃ u hardcode ráº£i rÃ¡c. Cáº£ hai theme pháº£i Ä‘á»c Ä‘Æ°á»£c; khÃ´ng dÃ¹ng mÃ u lÃ m dáº¥u hiá»‡u duy nháº¥t.
- BÃ i 0 chÆ°a yÃªu cáº§u auto-play, video observer, scroll-snap hay realtime chat. KhÃ´ng táº£i/phÃ¡t hÃ ng loáº¡t video Ä‘á»ƒ dá»±ng shell.

## 7. Quy trÃ¬nh lÃ m viá»‡c vÃ  báº±ng chá»©ng

1. Contract: chá»‘t hÃ nh vi tá»« báº£ng R01â€“R09, ghi lá»±a chá»n demo riÃªng.
2. Viáº¿t vÃ  cháº¡y test lá»—i cÃ³ Ã½ nghÄ©a cho reducer, theme vÃ  phÃ¢n trang trÆ°á»›c khi triá»ƒn khai chÃºng.
3. Implement thay Ä‘á»•i nhá» nháº¥t; refactor khi test váº«n xanh. KhÃ´ng táº¡o test chá»‰ Ä‘á»ƒ so khá»›p tá»«ng dÃ²ng code hoáº·c tÃ i liá»‡u.
4. Cháº¡y test/build phÃ¹ há»£p; kiá»ƒm tra browser cho container queries, touch targets, console vÃ  Profiler. jsdom khÃ´ng thay Ä‘Æ°á»£c kiá»ƒm tra layout tháº­t.
5. Cáº­p nháº­t WBS/báº±ng chá»©ng; chá»‰ Ä‘Ã¡nh dáº¥u DONE khi Ä‘áº¡t acceptance. Browser/Profiler chÆ°a cháº¡y pháº£i ghi NOT VERIFIED.

ChÆ°a cháº¡y láº¡i test/build Lab 4 trong lÆ°á»£t tÃ i liá»‡u nÃ y; káº¿t quáº£ cÅ© trong `SPRINT3_VERIFICATION.md` lÃ  lá»‹ch sá»­. TÃ i liá»‡u khÃ´ng Ä‘Æ°á»£c coi viá»‡c Ä‘á»c source lÃ  kiá»ƒm chá»©ng runtime.

- KhÃ´ng commit/push tá»± Ä‘á»™ng trong lÆ°á»£t nÃ y. Khi Ä‘Æ°á»£c yÃªu cáº§u commit, thá»±c hiá»‡n Ã­t nháº¥t hai commit atomic theo R08, vÃ­ dá»¥ state/theme vÃ  pagination/responsive integration; review diff trÆ°á»›c khi commit.
- KhÃ´ng táº¡o bÃ¡o cÃ¡o AI audit, service, abstraction hoáº·c dependency ngoÃ i nhu cáº§u hiá»‡n táº¡i.
- KhÃ´ng ghi DONE cho toÃ n Sprint 1 khi thiáº¿u Profiler hoáº·c 2 commit báº¯t buá»™c.


