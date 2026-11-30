# AI SWE build plan

This plan implements **AI SWE**, starting with **Module 1. Agent skills** (7 chapters, 25 lessons from `implementation.md`), built step by step, one chapter after the other.

## Model roles and verification loop

- **Coordinator and verifier (Gemini 4 Carbon High).** Writes each step spec in `docs/steps/NN-<name>.md`, verifies `pnpm build`, `pnpm test`, and `pnpm e2e` independently after each coder run, runs `unslop` and layout checks, runs planted-bug mutation checks to prove tests fail on real faults, fixes small review issues directly, and logs decisions in `docs/decisions.tsv`.
- **Implementation coder (Gemini 4 Neon High via `delegate_task`).** Implements each step from its spec file using `pnpm`, writing tests first, running `pnpm build`, `pnpm test`, and `pnpm e2e`, and reporting exact command output.

## Steps

| Step | Scope | Lessons added | Verification gate |
| :--- | :--- | :--- | :--- |
| 1 | Looseleaf UI shell, 13 hand-drawn agent-runtime diagram shapes, multi-module router (`#/skills/<slug>`), `BuildLabView`, `ProseView` code/callout blocks, `QuizView`, `SearchPalette`, `aiswe.progress`, `sources.ts`, Vitest + Playwright, and seed lesson `1.1` | `1.1 why-skills-exist` | `pnpm build`, `pnpm test`, `pnpm e2e`, boundary + type tests, planted bugs caught |
| 2 | **Chapter 1.** Why skills exist and how agents load them | `1.2 progressive-disclosure`, `1.3 skills-vs-everything-else`, `1.4 skill-discovery-and-paths` | Full Chapter 1 unit, content, `unslop`, 100% quiz key, and Playwright e2e checks |
| 3 | **Chapter 2.** Anatomy of `SKILL.md` and your first skill | `2.1` to `2.4` | Build, unit, content, `unslop`, quiz key, and e2e checks |
| 4 | **Chapter 3.** Multi-file skills (`references/`, `scripts/`, `assets/`, dynamic context) | `3.1` to `3.4` | Build, unit, content, `unslop`, quiz key, and e2e checks |
| 5 | **Chapter 4.** Execution control (tool scoping, `context: fork`, hooks, MCP) | `4.1` to `4.4` | Build, unit, content, `unslop`, quiz key, and e2e checks |
| 6 | **Chapter 5.** Architectural patterns for SWE skills | `5.1` to `5.3` | Build, unit, content, `unslop`, quiz key, and e2e checks |
| 7 | **Chapter 6.** Testing, evaluating, and benchmarking skills | `6.1` to `6.3` | Build, unit, content, `unslop`, quiz key, and e2e checks |
| 8 | **Chapter 7.** Security hardening, cross-agent packaging, and Capstone | `7.1` to `7.3` | Full 25-lesson Module 1 suite, accessibility, mobile 390px, and search checks |

After each chapter step is verified and committed, we report the verification summary before moving to the next chapter.
