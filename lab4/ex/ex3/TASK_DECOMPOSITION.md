# Work Breakdown Structure — Lab 4, Exercise 3

## Scope and implementation choices

Exercise 3 continues the Ex2 React + JavaScript project. It includes Exercise 1.3's legacy form validation refactor, Sprint 2's context-driven form, and Sprint 3's channel message API. The brief specifies `GET /api/channels/:channelId/messages` and channel IDs `nasa`, `esports-tribunal`, and `notNasa`, but leaves the message dataset/response shape and POST endpoint/payload/validation rules open. Sprint 2's exact form fields and validation rules are also unspecified. Choose small demo contracts in the relevant tasks and label them as implementation choices. T3–T5 implement the Sprint 2 form; T6–T7 implement the Sprint 3 backend.

**Overall status: IN PROGRESS**

## T1 — Duplicate Ex2 & Verify JavaScript Project

- **Task ID:** T1
- **Objective:** Create a standalone Ex3 copy of the useful Ex2 React Router/Master–Detail project without touching Ex1 or Ex2.
- **Subtasks:**
  1. Inspect Ex2 and repository state.
  2. Copy source and required configuration, excluding `.git`, `node_modules`, `dist`, coverage, caches, `.env`, and temporary files.
  3. Rename the npm project to Ex3 while keeping its JavaScript/Vite/React setup and routing.
  4. Install dependencies from Ex3's own lockfile and verify the copied app.
- **Dependencies:** None.
- **Files Involved:** `package.json`, `package-lock.json`, `index.html`, `.gitignore`, `vite.config.js`, `src/`.
- **Expected Output:** Standalone Vite + React + JavaScript project in Ex3 with React Router and Master–Detail behavior retained; no TypeScript or nested Git repository.
- **Test Cases:** `npm.cmd ci`; `npm.cmd test`; `npm.cmd run build`; run Vite and check `/`, `/people/ada`, and `/src/main.jsx` responses.
- **Acceptance Criteria:** Install, copied tests, and build pass; dev server starts and responds on root and a deep link; no TypeScript sources, nested `.git`, or generated folders are copied/tracked; Ex1 and Ex2 remain unchanged.
- **Status:** DONE

## T2 — Project Rules, Contracts & Testing Setup

- **Task ID:** T2
- **Objective:** Set project-wide rules and map the supplied Sprint 2/3 requirements to contracts and verification plans.
- **Subtasks:**
  1. Create `project-rules.md` for the JS/JSX frontend and Node/Express backend.
  2. Create this WBS with dependencies, expected files, tests, and acceptance criteria for every task.
  3. Inspect the copied Vitest/React Testing Library/jsdom setup and scripts; avoid redundant test dependencies.
  4. Record unprovided form/API details as open demo choices for later tasks.
- **Dependencies:** T1.
- **Files Involved:** `project-rules.md`, `TASK_DECOMPOSITION.md`, `package.json`, `vite.config.js`.
- **Expected Output:** Project rules, task contracts/test plan, and a confirmed frontend test setup. Backend tests can use Node's built-in test runner when backend code is introduced; no backend dependency is added now.
- **Test Cases:** Inspect available scripts and test configuration; confirm T1 test/build results are captured and every later task has a test case.
- **Acceptance Criteria:** Rules enforce JavaScript-only and contract-first workflow; all 12 WBS entries include required planning fields; unresolved contracts are marked as choices; no future Sprint feature is coded.
- **Status:** DONE

## T3 — FormContext & Synchronous Validation Engine

- **Task ID:** T3
- **Objective:** Build context-based form state and deterministic validation from values and rules.
- **Subtasks:**
  1. Use demo fields `name` and `email`; rules have `required: true` and optional `email: true` flags. These are implementation choices because the brief does not specify fields/rules.
  2. Define and test the `FormProvider` contract: `initialValues`, `rules`, context `values`, `errors`, `isValid`, and `updateField(name, value)`.
  3. Add `FormContext` and provider state with `createContext()`/`useContext()`.
  4. Implement `evaluateErrors(values, rules)` as a synchronous utility; derive `isValid` from errors without effects that synchronize errors.
- **Dependencies:** T2.
- **Files Involved:** `src/form/FormContext.jsx`, `src/form/validation.js`, and `src/form/FormContext.test.jsx`.
- **Expected Output:** Context-driven form state with deterministic errors and validity.
- **Test Cases:** Valid/invalid values yield expected errors; changing values recalculates errors synchronously; no cascading effect loop.
- **Acceptance Criteria:** Context exposes agreed state/actions; `evaluateErrors` is pure and tested; `isValid` derives from current errors; no error-syncing `useEffect` chain.
- **Status:** DONE

## T4 — SimpleForm, InputField & Accessibility

- **Task ID:** T4
- **Objective:** Render controlled fields and validation feedback with accessible IDs and relationships.
- **Subtasks:**
  1. Define and test field props/labels/validation display contract.
  2. Implement `SimpleForm.jsx` and `InputField.jsx` using T3 context.
  3. Use `useId()` for stable unique IDs and connect error/help text with `aria-describedby`; set `aria-invalid` correctly.
- **Dependencies:** T3.
- **Files Involved:** `src/form/SimpleForm.jsx`, `src/form/InputField.jsx`, `src/form/SimpleForm.test.jsx`, and `src/App.css`.
- **Expected Output:** Accessible multi-field form with inline validation feedback.
- **Test Cases:** Labels target inputs; IDs are unique across repeated fields/forms; invalid state and described error are present; valid input clears invalid state.
- **Acceptance Criteria:** Inputs use context state; required ARIA attributes and IDs are correct; automated accessibility assertions pass.
- **Status:** DONE

## T5 — ShowData JSON Inspector & Valid Submit

- **Task ID:** T5
- **Objective:** Display submitted form data as JSON only when the form is valid.
- **Subtasks:**
  1. Use `name` and `email` as demo fields with required and email-format rules; use `/form` as the demo route. These are implementation choices, not requirements from the slide.
  2. Add failing integration tests for invalid and valid submission.
  3. Implement `ShowData` and connect it to valid submission.
- **Dependencies:** T3 and T4.
- **Files Involved:** `src/form/ShowData.jsx`, `src/form/FormPage.jsx`, `src/form/FormPage.test.jsx`, `src/App.jsx`, `src/layouts/PeopleLayout.jsx`, and `src/App.css`.
- **Expected Output:** Valid submit renders a readable JSON representation of current values.
- **Test Cases:** Invalid submit does not render inspector output; valid submit shows matching JSON.
- **Acceptance Criteria:** Inspector appears only after valid submission and accurately reflects submitted values.
- **Status:** DONE

## T6 — Express Server & Channel Messages GET API

- **Task ID:** T6
- **Objective:** Create a small Express backend and the specified channel messages GET route.
- **Subtasks:**
  1. Use `GET /api/channels/:channelId/messages` returning a JSON array of `{ id, channelId, author, text }` objects; this response shape and sample data are implementation choices.
  2. Write tests for all supported channels and unknown IDs before implementation.
  3. Create a separate backend package/server with the required Express dependency and start/test scripts.
  4. Implement `GET /api/channels/:channelId/messages` for the three specified channel IDs.
- **Dependencies:** T2.
- **Files Involved:** `server/package.json`, `server/package-lock.json`, `server/app.js`, `server/index.js`, `server/data/messages.js`, `server/routes/channels.js`, and `server/tests/api.test.js`.
- **Expected Output:** Independently startable Express API with stable demo message IDs and the documented direct-array response.
- **Test Cases:** Each supported channel returns its messages and expected status/shape; unknown channel behavior is explicitly tested.
- **Acceptance Criteria:** Required route responds for all three channel IDs; tests pass; sample data/schema is documented as a demo choice.
- **Status:** DONE

## T7 — CORS Configuration & POST Payload Validation

- **Task ID:** T7
- **Objective:** Allow the frontend origin and strictly validate an incoming POST payload.
- **Subtasks:**
  1. Use the implementation-choice endpoint `POST /api/channels/:channelId/messages` with exactly `{ author, text }`; trim both strings and limit them to 40 and 500 characters respectively.
  2. Add failing valid/invalid request tests.
  3. Configure `cors()` for the Vite origin `http://localhost:5173` (overridable by `FRONTEND_ORIGIN`) and reject malformed/unexpected payloads with a consistent JSON error response.
- **Dependencies:** T2 and T6.
- **Files Involved:** `server/package.json`, `server/package-lock.json`, `server/app.js`, `server/routes/channels.js`, `server/middleware/errorHandler.js`, `server/tests/api.test.js`, and `server/tests/security.test.js`.
- **Expected Output:** CORS-enabled API and a strict, documented POST contract.
- **Test Cases:** Allowed frontend preflight; unrelated origin receives no CORS grant; valid POST; missing/wrong-type/blank/oversized/unexpected/array/null payloads; invalid channel; malformed JSON; inherited object property names rejected as channels.
- **Acceptance Criteria:** CORS behavior and all validation cases are covered by passing backend tests; no secrets are hardcoded.
- **Status:** DONE

## T8 — useForumMessages Custom Hook & AbortController

- **Task ID:** T8
- **Objective:** Fetch channel messages with cancellation and stale-response protection.
- **Subtasks:**
  1. Define return contract `{ messages, loading, error }`; use `VITE_API_BASE_URL` with `http://localhost:3001` as the development default.
  2. Write failing hook tests for URL selection, loading/success, channel switch, abort, stale responses, and failures.
  3. Implement `useForumMessages.js` with `useState`, `useEffect`, `AbortController`, and `channelId` dependency.
  4. Hide messages from an earlier channel immediately and prevent aborted/stale responses from updating current state.
- **Dependencies:** T6.
- **Files Involved:** `src/hooks/useForumMessages.js` and `src/hooks/useForumMessages.test.jsx`.
- **Expected Output:** Hook returns documented loading/data/error state for a channel.
- **Test Cases:** Successful fetch; request cancellation on channel change/unmount; late response does not replace newer channel data; error state is visible.
- **Acceptance Criteria:** Old requests are aborted and stale results ignored; hook cleanup is tested; no memory-leak warnings in test output.
- **Status:** DONE

## T9 — Live Channel Switcher & Semantic Message Rendering

- **Task ID:** T9
- **Objective:** Connect the hook to a small channel selector and render messages semantically.
- **Subtasks:**
  1. Use `/forum` as the demo route, default to `nasa`, and write tests for the route and three channel choices.
  2. Add only the three specified channel choices.
  3. Use `useForumMessages` for API data and render loading, error, and empty states.
  4. Render messages as `<dl>` entries using keyed `React.Fragment` elements with `key={msg.id}`.
- **Dependencies:** T8.
- **Files Involved:** `src/forum/ChannelSwitcher.jsx`, `src/forum/ChannelSwitcher.test.jsx`, `src/App.jsx`, `src/layouts/PeopleLayout.jsx`, and `src/App.css`.
- **Expected Output:** Small interface to switch among `nasa`, `esports-tribunal`, and `notNasa` and view messages.
- **Test Cases:** Switching requests the chosen channel; loading/error/success states render; message terms/definitions are readable and keyed.
- **Acceptance Criteria:** Three channel options work; message list uses semantic definition list and stable message IDs; no unrelated controls/features are added.
- **Status:** DONE

## T10 — Slow 3G Network & Cancellation Verification

- **Task ID:** T10
- **Objective:** Verify cancellation during rapid channel changes under throttled network conditions.
- **Subtasks:**
  1. Use the delayed-response hook tests in `src/hooks/useForumMessages.test.jsx` for automated abort/stale-response coverage.
  2. Use Chrome DevTools Slow 3G and inspect in-flight requests during repeated changes.
  3. Record observed cancellation/stale-response behavior and retain permitted evidence.
- **Dependencies:** T8 and T9.
- **Files Involved:** `src/hooks/useForumMessages.test.jsx` and `SPRINT3_VERIFICATION.md`.
- **Expected Output:** Automated delayed-request result plus a browser observation or a clear record that manual throttling could not be verified.
- **Test Cases:** Rapidly switch between channels during pending requests; inspect request cancellation and final UI state.
- **Acceptance Criteria:** Automated tests confirm abort/stale protection; manual Slow 3G evidence is required to mark this task DONE.
- **Verification Note:** Automated delayed-request tests pass. Chrome DevTools could not be opened because the computer-use helper failed to connect its native pipe after retry and reset; no manual Slow 3G observation or screenshot is available.
- **Status:** NOT VERIFIED

## T11 — Full-Stack Integration, Error Log Verification & Refactoring

- **Task ID:** T11
- **Objective:** Integrate frontend, API, cancellation, and validation and review observed error output.
- **Subtasks:**
  1. Add an integration test that starts the Express app on an ephemeral local port and calls it through `useForumMessages`; an optional base URL override is an implementation choice for integration testing.
  2. Exercise all valid channel reads, invalid channel/API error, POST security cases, delayed channel changes, and Sprint 2 validation.
  3. Record actual HTTP responses and test outcomes in `SPRINT3_VERIFICATION.md`, without fabricating server logs or including secrets.
  4. Run frontend and backend together using the documented local commands and refactor only if checks find a problem.
- **Dependencies:** T3–T10.
- **Files Involved:** `src/hooks/useForumMessages.js`, `src/hooks/useForumMessages.integration.test.jsx`, `SPRINT3_VERIFICATION.md`, and existing frontend/backend tests.
- **Expected Output:** Test-proven hook-to-Express integration and a verification record distinguishing automated results from manual browser checks.
- **Test Cases:** Frontend suite; backend suite; manual full-stack happy/error paths; cancellation scenario; log review.
- **Acceptance Criteria:** Hook-to-Express HTTP integration and API success/error responses are exercised; Sprint 2 tests remain green; the verification record distinguishes observed results and unavailable browser checks; no secret data is logged.
- **Status:** DONE

## T12 — Final Testing, Documentation & Git Verification

- **Task ID:** T12
- **Objective:** Complete Exercise 3 verification and prepare a clear handoff.
- **Subtasks:**
  1. Run all frontend/backend tests and the frontend production build; inspect available scripts for lint support.
  2. Verify JavaScript-only source, API behavior, accessibility, inherited routes, and available browser cancellation evidence.
  3. Update this WBS and `SPRINT3_VERIFICATION.md` with observed results and unresolved checks.
  4. Review Git history/status and confirm Ex1/Ex2 are unchanged.
- **Dependencies:** T3–T11.
- **Files Involved:** Project README/run instructions if needed, this WBS, tests, and only task-related source files.
- **Expected Output:** Verified implementation, reproducible run instructions, WBS results, and clean scoped Git history.
- **Test Cases:** Full frontend/backend suites; production build; browser checks; Git diff/status/history review.
- **Acceptance Criteria:** Every claim is backed by a run/check; generated/secrets/unrelated files are absent from commits; unavailable checks are marked unverified.
- **Verification Note:** Frontend tests: 28 passed; backend tests: 21 passed; production build passed. No lint script is configured. `/people`, `/form`, and `/forum` route tests pass. Ex1/Ex2 have no changes. Chrome DevTools Slow 3G, browser rendering, and browser console inspection remain unverified, so the full exercise is not marked DONE.
- **Status:** NOT VERIFIED
