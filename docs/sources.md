# Content sources and what the license allows

Every lesson, diagram, build lab, and quiz in AI SWE is our own original writing. Ideas, specifications, CLI flags, and protocol facts are not protected by copyright, while a source's prose, diagrams, and outline are. No lesson adapts or paraphrases any source below. Every source appears strictly in a lesson's further-reading list with `use: "link"`.

Stars and repository license fields come from `https://api.github.com/repos/<owner>/<repo>`, checked on 2026-11-29. `anthropics/skills` and `vercel-labs/agent-skills` have no root `LICENSE` file (`None` in GitHub's API, with per-skill licenses inside subdirectories where present), so both are treated as `Link only.` at the repository level.

## Sources

| Repo | Stars | License | Rule |
|---|---|---|---|
| [agentskills/agentskills](https://github.com/agentskills/agentskills) | 27,756 | Apache-2.0 | Link. |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) | 41,396 | MIT | Link. |
| [openai/codex](https://github.com/openai/codex) | 136,794 | Apache-2.0 | Link. |
| [google-gemini/gemini-cli](https://github.com/google-gemini/gemini-cli) | 109,381 | Apache-2.0 | Link. |
| [anthropics/skills](https://github.com/anthropics/skills) | 202,321 | None | Link only. |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 35,168 | None | Link only. |

## Rules

**Link.** A lesson may link the repository in its further-reading list. Even where Apache-2.0 or MIT would permit adaptation with attribution, we write every lesson, diagram, example, and quiz from scratch in our own words.

**Link only.** A lesson may link the repository in its further-reading list. It never copies or paraphrases prose, templates, or diagrams from that repository.

## Enforcement

`src/content/sources.ts` mirrors the table above in TypeScript. `src/content/sources.test.ts` parses `docs/sources.md` during `pnpm build` and fails the build if the two tables diverge. `src/content/license.typetest.ts` proves via `@ts-expect-error` that `use: "adapted"` is a compile error for every repository.
