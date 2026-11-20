# Work Breakdown Structure — Lab 4, Exercise 2

## Requirements and implementation choices

Exercise 2 combines Exercises 1.2.1 and 1.2.2 in one React + JavaScript project. The supplied requirements specify React Router v7 declarative routes, nested layouts and active `NavLink`, a responsive master–detail CSS Grid with `grid-template-columns: minmax(280px, 1fr) 2fr`, URL ID parsing with `useParams()`, `people.find()`, a 404 state, and semantic `<dl>/<dt>/<dd>` details. The assignment does not define route paths, a people dataset, a mobile breakpoint, or complete component contracts. T2–T5 will choose the smallest demo values needed and record them as implementation choices.

**Overall status: IN PROGRESS**

## T1 — Duplicate Project & JavaScript Migration

- **Task ID:** T1
- **Objective:** Create an independent Ex2 project by copying only relevant Ex1 source/configuration and converting it from TypeScript to JavaScript/JSX.
- **Subtasks:**
  1. Inspect Ex1 and the existing repository state.
  2. Copy the Vite/React project files and appropriate styling/test setup, excluding `node_modules`, `dist`, caches, and `.git`.
  3. Rename `.tsx` files to `.jsx` and `.ts` config files to `.js`; remove type annotations and TypeScript-only configuration/dependencies.
  4. Keep reusable UI styling and test setup; remove the Ex1-only loading/detail demo and its tests.
  5. Add the React Router v7 dependency required by the upcoming router task; do not implement routes in T1.
- **Dependencies:** None.
- **Expected Output:** Independent Vite + React + JavaScript project in `lab4/ex/ex2/`; `src/App.jsx`, `src/main.jsx`, `vite.config.js`, `index.html`, package manifest/lockfile, and base styling/test setup. `react-router` is installed at v7.18.6. No TypeScript files/configs or copied build/dependency folders.
- **Test Cases:** A first failing app-shell test was observed before replacing the copied Ex1 shell. Then `npm.cmd test` passed (1 file, 1 test); `npm.cmd run build` passed. `npm.cmd run dev -- --host 127.0.0.1` started Vite, and `curl.exe` returned HTTP 200 for `/` and `/src/main.jsx`.
- **Acceptance Criteria:** Source/configuration is JavaScript/JSX only; no nested Git repository or generated folders are copied/tracked; React Router v7 is installed; project tests and production build pass; Ex1 remains unchanged.
- **Status:** DONE

## T2 — React Router v7 Setup & Declarative Routes

- **Task ID:** T2
- **Objective:** Replace manual/path-based routing with React Router v7 `<Routes>`, `<Route>`, and `element={<Component />}`.
- **Subtasks:**
  1. Decide simple route paths and document them as demo choices.
  2. Write failing tests for route rendering and unknown paths.
  3. Add `BrowserRouter` and declarative route elements using the installed v7 package.
- **Dependencies:** T1.
- **Expected Output:** React Router v7 route tree, likely in `src/App.jsx` (exact route paths are implementation choices).
- **Test Cases:** `src/App.test.jsx` verifies `/`, `/people`, and unmatched paths. Initial tests failed before route implementation; `npm.cmd test` now passes (2 tests), and `npm.cmd run build` passes.
- **Acceptance Criteria:** Uses v7 `<Routes>`/`<Route>` with `element` props; selected routes and fallback render; tests and build pass. Route paths are demo choices; layout nesting is T3.
- **Status:** DONE

## T3 — Nested Route Layout & Active NavLink

- **Task ID:** T3
- **Objective:** Add a shared people layout that renders nested route content through `<Outlet />` and highlights the active `NavLink`.
- **Subtasks:**
  1. Define the shared navigation/layout contract and failing tests.
  2. Create `PeopleLayout.jsx` with navigation and `<Outlet />`.
  3. Use a `NavLink` `className` callback that checks `isActive`.
- **Dependencies:** T2.
- **Expected Output:** `src/layouts/PeopleLayout.jsx`, route nesting in `src/App.jsx`, and only the styling needed for active navigation.
- **Test Cases:** `src/PeopleLayout.test.jsx` checks nested People content and active/inactive link classes. The test failed before layout implementation; full `npm.cmd test` now passes (2 files, 3 tests), and `npm.cmd run build` passes.
- **Acceptance Criteria:** Nested routes render via `<Outlet />`; both `NavLink` elements use `className` callbacks with `isActive`; active styling is visible in CSS; navigation uses router links and does not reload the document.
- **Status:** DONE

## T4 — Responsive PeopleLayout & Master–Detail CSS Grid

- **Task ID:** T4
- **Objective:** Present the people list and selected detail in the required responsive two-column grid.
- **Subtasks:**
  1. Write a failing layout/style contract test before implementation.
  2. Apply `grid-template-columns: minmax(280px, 1fr) 2fr` at the desktop layout.
  3. Choose and document a simple mobile breakpoint because the assignment does not prescribe one.
  4. Verify the layout at desktop and narrow viewport sizes where browser tooling permits.
- **Dependencies:** T2 and T3.
- **Expected Output:** `src/layouts/PeopleLayout.jsx` renders a small master list from `src/data/people.js` beside its nested detail outlet. `src/App.css` uses the required desktop grid and switches to one column below 36rem (implementation choice).
- **Test Cases:** `src/PeopleLayout.test.jsx` verifies the list, its links, and the exact computed desktop grid declaration; both tests pass. Mobile CSS is source-reviewed; no real-browser viewport inspection was available.
- **Acceptance Criteria:** Desktop grid uses `minmax(280px, 1fr) 2fr`; master links are visible and selected routes can be highlighted; mobile CSS collapses to one column. Browser pixel behavior remains to be checked during T6 if tooling is available.
- **Status:** DONE

## T5 — PersonDetail, useParams & 404 Handling

- **Task ID:** T5
- **Objective:** Resolve the selected person from the URL and render semantic details or a not-found state.
- **Subtasks:**
  1. Select a small people dataset and route parameter name as demo choices; write failing tests for valid and invalid IDs.
  2. Read the ID with `useParams()`.
  3. Find the record using `people.find()`.
  4. Render `NotFoundState` for an unknown ID.
  5. Render person fields as `<dl>`, `<dt>`, and `<dd>`.
- **Dependencies:** T2 and T4.
- **Expected Output:** `src/pages/PersonDetail.jsx` reads `personId` via `useParams()`, finds a record in `people` with `people.find()`, and renders semantic details. `src/components/NotFoundState.jsx` handles invalid IDs.
- **Test Cases:** `src/PersonDetail.test.jsx` covers a valid ID and `<dl>/<dt>/<dd>`, an unknown ID, and navigation from a master link. All 3 tests pass.
- **Acceptance Criteria:** Valid IDs display the matching person; unknown IDs render a non-crashing 404 state; selecting a person opens its nested detail route; semantic definition list is used; tests pass.
- **Status:** DONE

## T6 — Testing, Integration, Refactoring & Final Verification

- **Task ID:** T6
- **Objective:** Verify the combined router and master–detail exercise, refactor for clarity, and preserve task-scoped Git history.
- **Subtasks:**
  1. Run all automated tests and production build.
  2. Review JavaScript-only source, route/parameter behavior, nested layout, active link, 404 state, and semantic details.
  3. Check responsive browser layout and console output where browser tooling is available.
  4. Confirm no generated files or Ex1 changes were committed.
  5. Complete the required atomic commits for router layout and detail-route handling.
- **Dependencies:** T2, T3, T4, and T5.
- **Expected Output:** Integrated Exercise 2 code, updated WBS, automated/build/server evidence, and task-scoped commits. Browser visual/console checks are reported separately because no browser UI host is available.
- **Test Cases:** `npm.cmd test` passed (3 files, 7 tests); `npm.cmd run build` passed. `npm.cmd run` confirms no lint script. Dev server served `/`, `/people`, `/people/ada`, and `/people/unknown` with HTTP 200. Automated navigation, parameter lookup, invalid ID, semantic list, and grid assertions pass. Browser viewport and DevTools console inspection were unavailable; Vite server output showed no warning during the tested start/requests. Git history/status reviewed.
- **Acceptance Criteria:** Available automated tests and production build pass; routes and parameter states pass tests; required grid and semantic HTML are verified; no TypeScript or generated files are tracked; limitations of browser-only verification are recorded. T6 is complete for available checks, while the overall exercise remains `IN PROGRESS` until browser viewport/console checks can be performed.
- **Status:** DONE
