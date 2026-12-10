# HW3 code contract — Slide 32

| Authentication and routing | Responsive access and real time |
| --- | --- |
| `middleware/verifyFirebaseToken.js` reads `Authorization: Bearer <Firebase ID token>`; `admin.auth().verifyIdToken(token)` via modular Admin SDK; verified claims map to `req.user`. Missing/invalid token → 401 before reads/writes or private-channel authorization. | `.chat-workspace-container` sets `container-type: inline-size; container-name: chatWorkspace`. At `@container chatWorkspace (max-width:600px)`, room list becomes a drawer; `aria-expanded` reflects state. Buttons/fields meet 44px minimum targets; bubbles use high contrast. |
| Room A `community-appeal`: #JusticeForHimassTanVuu verification. Room B `hen-ho-nhung-khong-yeu`: Khiem & Huong Giang tactical debate. Only these IDs pass REST/Pusher validation. | One Pusher connection per signed-in client session; private room subscription changes with room. MongoDB Change Stream watches only inserts into the two rooms and triggers the matching private channel. |
| MongoDB messages persist; sender UID/name come from verified token, not request JSON. Unauthorized writes have no DB effect. | WCAG 2.2 AA and Lighthouse ≥95 are targets; report measured outcomes and limitations in AI_AUDIT. |
