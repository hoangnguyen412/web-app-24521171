# Work Breakdown Structure — Exercise 1.1

## Requirements and planning notes

The requirements in this WBS come from the exercise brief supplied by the student and the two attached screenshots. The screenshots illustrate `PersonDetail` and a `Skeleton`; they do not define required route names, a complete component contract, an exact skeleton design/size, a testing framework, or a CLS measurement procedure. No starter source files were present in `lab4/ex/ex1/`. T1 selected `/person/1` and a no-props `PersonDetail` as the smallest runnable demo. This route and its sample copy are implementation choices, not official requirements. The browser pathname is used for this single-route demonstration, avoiding an additional router dependency.

Work proceeds in dependency order: T1 defines the project and contracts; T2 and T3 implement lazy route loading and its loading boundary; T4 verifies dimensions and CLS; T5 verifies accessibility; T6 performs final regression and cleanup. T4 and T5 depend on the loading UI from T3.

**Overall status: IN PROGRESS**

## T1 — Project Setup & Component Contract

- **Task ID:** T1
- **Objective:** Inspect/establish the React + TypeScript project baseline and define explicit contracts and tests before implementation.
- **Subtasks:**
  1. Inspect `lab4/ex/ex1/`, repository conventions, and available project tooling.
  2. Establish only the minimal React + TypeScript setup required to run the exercise, if needed.
  3. Translate the four stated requirements into route/loading/accessibility contracts.
  4. Decide and document any minimum demo route/component/data needed because the brief gives no concrete route; label these as implementation choices.
  5. Identify the available automated test approach and write the initial failing tests before feature implementation.
- **Expected Output:** Minimal React + TypeScript + Vite app; Vitest with React Testing Library and jsdom; `App` shell and React DOM entry point. Demo contract: `/person/1` renders a `PersonDetail` route component with no props, a “Person Detail” heading, and short explanatory text; other paths show a simple not-found view. Exact route/component are implementation choices. Source files: `src/App.tsx`, `src/main.tsx`; configuration: `package.json`, `vite.config.ts`, `tsconfig*.json`; tests under `src/`.
- **Dependencies:** None.
- **Test Cases:** `src/App.test.tsx` asserts the app shell heading. Confirm baseline using `npm.cmd test` and `npm.cmd run build`.
- **Acceptance Criteria:** Project setup and test tooling are available; demo route and component contract are documented as implementation choices; baseline test and production build pass; no T2/T3 behavior has been implemented.
- **Status:** DONE

## T2 — Route-Level Code Splitting with `React.lazy()`

- **Task ID:** T2
- **Objective:** Load route-level components with dynamic imports and `React.lazy()` so they can be split into separate chunks.
- **Subtasks:**
  1. Use T1's confirmed route/component contract.
  2. Add a failing automated test/check for the lazy route behavior or code-splitting contract.
  3. Apply `React.lazy(() => import(...))` to the confirmed route-level component(s).
  4. Verify production output contains the expected separate lazy chunk(s), using existing tooling.
- **Expected Output:** `/person/1` conditionally renders the lazy `PersonDetail` route component. This route is a demo choice from T1. Implementation: `src/App.tsx` and `src/pages/PersonDetail.tsx`.
- **Dependencies:** T1.
- **Test Cases:** `src/App.test.tsx` checks that `/person/1` renders the detail heading. `npm.cmd test` passed (2 tests). `npm.cmd run build` passed and emitted `dist/assets/PersonDetail-BkaeTqYG.js` separately from the main bundle.
- **Acceptance Criteria:** The demo route uses `lazy(() => import(...))`; the route renders its content; tests pass; production output confirms a separate lazy chunk.
- **Status:** DONE

## T3 — Suspense Boundaries & Skeleton Fallback

- **Task ID:** T3
- **Objective:** Show a skeleton fallback while a lazy-loaded route/component is pending, then render the real content when loading completes.
- **Subtasks:**
  1. Define a failing test for the pending and resolved loading states.
  2. Place `<Suspense>` around the lazy-loaded component(s) at the boundary established by T1.
  3. Implement the simplest skeleton that corresponds to the confirmed content contract; document any visual/design choice absent from the brief.
  4. Verify the fallback is replaced by the loaded content.
- **Expected Output:** `src/components/Skeleton.tsx` and `Skeleton.css` provide a simple loading message and placeholder blocks. `src/App.tsx` renders this fallback inside Suspense. The plain visual treatment is an implementation choice; exact design/dimensions remain for T4.
- **Dependencies:** T1 and T2.
- **Test Cases:** `src/App.loading.test.tsx` delays the dynamic import, asserts the skeleton appears while pending, then checks `Person Detail` appears and the message disappears. `npm.cmd test` passed (2 files, 3 tests); `npm.cmd run build` passed.
- **Acceptance Criteria:** `/person/1` lazy content is wrapped in Suspense; the skeleton appears during the pending import and the real detail replaces it; automated tests and build pass. Dimension matching, CLS measurement, and ARIA remain in T4/T5.
- **Status:** DONE

## T4 — Zero Layout Shift & Dimension-Matched Skeleton

- **Task ID:** T4
- **Objective:** Match the fallback's occupied space to the loaded component and measure the CLS = 0 target.
- **Subtasks:**
  1. Define the loaded content and viewport scenario to measure from T1's contract and T3's implementation.
  2. Add a failing check for the reserved fallback geometry where feasible with selected tooling.
  3. Match skeleton dimensions/layout to the loaded content so the transition does not move surrounding content.
  4. Measure CLS in a documented browser setup and retain the result/evidence.
- **Expected Output:** `src/components/DetailPanel.css` is shared by Skeleton and PersonDetail and reserves the same `border-box`, `width: 100%`, `max-width: 42rem`, `min-height: 12rem`, and padding at both breakpoints. These dimensions are implementation choices, not slide requirements. `src/layout.test.tsx` checks matching computed styles while the import is pending and after it resolves.
- **Dependencies:** T1 and T3.
- **Test Cases:** `src/layout.test.tsx` verifies matching computed width, max-width, min-height, padding, and box-sizing on the fallback and loaded panel; it passed (1 test, also included in the final 4-test suite). Browser measurement was attempted, but Computer Use reported that the browser access host was unavailable; installed headless Chrome/Edge did not expose a DevTools endpoint in this environment. No CLS measurement was obtained.
- **Acceptance Criteria:** Shared layout geometry and responsive CSS are implemented and covered by tests. Browser CLS and pixel-level viewport checks remain unverified; CLS = 0 is not claimed.
- **Status:** IN PROGRESS

## T5 — Accessibility with ARIA Attributes

- **Task ID:** T5
- **Objective:** Make the loading state available to assistive technologies with `aria-busy="true"` and `aria-live="polite"`.
- **Subtasks:**
  1. Define a failing automated assertion for the fallback accessibility attributes.
  2. Add the required attributes to the loading fallback/region according to the contract.
  3. Verify attribute values during loading and the state transition after content resolves.
- **Expected Output:** `src/components/Skeleton.tsx` applies `aria-busy="true"` and `aria-live="polite"` to the loading `<main>` region. The loaded `PersonDetail` region is not busy.
- **Dependencies:** T1 and T3.
- **Test Cases:** `src/App.loading.test.tsx` checks both ARIA values during pending import and confirms the resolved detail region has no `aria-busy="true"`. `npm.cmd test -- src/App.loading.test.tsx` passed (1 test).
- **Acceptance Criteria:** Required ARIA values are on the loading landmark; the loaded content replaces the loading region and does not remain busy; automated assertions pass. Assistive-technology behavior was not manually tested.
- **Status:** DONE

## T6 — Final Testing, Refactoring & Verification

- **Task ID:** T6
- **Objective:** Refactor the completed work, run final regression checks, verify all four requirements, and create atomic commits.
- **Subtasks:**
  1. Refactor for readability while preserving the contracts and passing tests.
  2. Run the exercise automated tests and available type-check, lint, and production build commands.
  3. Recheck lazy chunks, Suspense fallback/resolution, skeleton geometry/CLS measurement, and ARIA state.
  4. Record actual command results and performance evidence; do not infer unrun results.
  5. Commit completed changes in focused atomic commits using Conventional Commit syntax.
- **Expected Output:** Final code review, test/typecheck/build results, production chunk verification, Git history review, and an updated WBS. The remaining browser/CLS limitation is recorded; T4 remains `IN PROGRESS`.
- **Dependencies:** T2, T3, T4, and T5.
- **Test Cases:** `npm.cmd test` passed: 3 files, 4 tests. `npm.cmd run typecheck` passed. `npm.cmd run build` passed and emitted a separate `PersonDetail-BHSl4Ulz.js` chunk. `npm.cmd run` confirms there is no lint script. Route splitting, Suspense transitions, shared responsive CSS values, and fallback ARIA attributes were checked in source/build/tests. Browser pixel layout, assistive-technology behavior, and CLS could not be measured in this environment.
- **Acceptance Criteria:** Final source review and available automated checks are complete; route chunk and loading states are verified; lint absence and unmeasured browser/CLS/assistive-technology checks are explicitly reported; Git history uses task-scoped Conventional Commits. T6 is complete as a verification/reporting task, while T4 remains open pending a real browser CLS measurement.
- **Status:** DONE
