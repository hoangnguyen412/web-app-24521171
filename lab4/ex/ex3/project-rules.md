# Project Rules — Lab 4, Exercise 3

These rules apply to all of `lab4/ex/ex3/`.

## Stack and project boundaries

- Frontend: React with JavaScript; components use `.jsx`, hooks/utilities use `.js`.
- Backend: Node.js and Express, kept separate from the frontend.
- Do not use TypeScript, `.ts`/`.tsx`, or TypeScript-only syntax.
- Keep the project understandable for a student learning Web Application Development. Prefer small modules and avoid overengineering.
- Use only dependencies needed for the exercise. Do not add features beyond the stated requirements.
- Never hardcode secrets. Do not change Exercise 1 (`ex1`) or Exercise 2 (`ex2`); keep useful copied functionality working.
- Keep `node_modules`, `dist`, coverage output, caches, secrets, and temporary files out of source control.

## Contract-first workflow

For every feature, use this sequence:

1. **Contract:** identify inputs, outputs, and behavior from the brief; record implementation choices separately.
2. **Fail Test:** write and run an automated test showing the missing behavior.
3. **Implement:** make the smallest change that satisfies the contract.
4. **Refactor:** improve clarity while retaining passing tests.

Do not implement a feature before its requirement and corresponding failing test are established. Where the brief leaves form fields, message data/schema, POST endpoint/payload, or validation rules unspecified, choose a minimal demo contract and label it as an implementation choice.

## Verification and Git

- Every WBS task must have acceptance criteria. Mark a task `DONE` only after its relevant checks have run and passed.
- Report only observed test/build/runtime results. Keep unavailable browser checks explicitly unverified.
- Use focused atomic commits with Conventional Commit messages such as `feat(ex3): ...`, `test(ex3): ...`, or `docs(ex3): ...`.
- Do not include unrelated files or generated artifacts in commits.
- Do not create an AI audit file.
