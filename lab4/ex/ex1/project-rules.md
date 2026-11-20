# Project Rules — Lab 4, Exercise 1.1

These rules apply to the entire `lab4/ex/ex1/` directory.

## Technology and scope

- Use React with TypeScript; use `.tsx` for React components.
- Keep code simple, readable, and suitable for a student learning React.
- Use types that describe component props and values. Do not use `any` casually.
- Do not add features outside Exercise 1.1 or install unnecessary libraries.
- Change only files related to the current task.

## Contract-first workflow

For each feature, follow this order:

1. **Contract:** identify the requirement and define the relevant component/API behavior.
2. **Fail Test:** write and run an automated test that demonstrates the missing behavior.
3. **Implement:** make the smallest change that satisfies the contract and test.
4. **Refactor:** improve clarity while keeping the tests passing.

Do not implement a feature before its requirement, contract, and failing test are identified. The provided `PersonDetail` and `<Suspense>` snippets are examples, not a complete route list or component contract. Do not treat example names, routes, skeleton dimensions, or designs as official requirements. If implementation needs a demo route or data, choose the smallest workable addition and document it as an implementation choice, not an assignment requirement.

## Verification

- Run the relevant tests before marking any task `DONE`.
- Report test, build, and performance results only after actually checking them.
- CLS = 0 is a goal that must be measured under a recorded test setup; do not claim it without evidence.

## Git

- Use atomic commits with Conventional Commit messages, for example `test(ex1): ...` and `feat(ex1): ...`.
- Keep each commit scoped to the task it completes and exclude unrelated files.
