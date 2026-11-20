# Project Rules — Lab 4, Exercise 2

These rules apply throughout `lab4/ex/ex2/`.

## Stack and scope

- Use React with JavaScript. Write React components in `.jsx` files and ordinary JavaScript modules in `.js` files.
- Use React Router v7 from the `react-router` package.
- Do not add TypeScript, `.ts`/`.tsx` files, or TypeScript-specific syntax.
- Keep code direct, readable, and suitable for a student learning React.
- Add only libraries needed by the exercise and do not add features outside its requirements.
- Make task-scoped changes; do not alter Exercise 1.1 or unrelated exercises.

## Contract-first workflow

For each feature, follow this sequence:

1. **Contract:** define behavior from the exercise requirements and record any implementation choices separately.
2. **Fail Test:** write and run an automated test that demonstrates the missing behavior.
3. **Implement:** make the smallest change that satisfies the contract.
4. **Refactor:** improve clarity while keeping tests passing.

Do not start feature implementation before its contract and failing test are identified. The exercise leaves route paths, people data, mobile breakpoint, and full component contracts open; choose simple demo values when needed and do not describe them as official requirements.

## Completion and Git

- Every task must have acceptance criteria in `TASK_DECOMPOSITION.md`.
- Run relevant tests/checks before changing a task to `DONE`; report only results that were actually observed.
- Use atomic Git commits with Conventional Commit messages, such as `feat(ex2): ...`, `test(ex2): ...`, or `docs(ex2): ...`.
- Keep generated folders such as `node_modules/` and `dist/` out of commits.
