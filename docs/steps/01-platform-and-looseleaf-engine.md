# Step 01: AI SWE Looseleaf platform, agent diagram engine, and lesson 1.1

## Goal

Scaffold the **AI SWE** interactive learning web app in `/Users/mini4/.t3/worktrees/AI-SWE/t3-63b6ecf6-61a322afb2af02e4` with Looseleaf hand-drawn UI components, 13 recognizable AI-agent runtime diagram shapes in the ink scene engine, multi-module routing (`#/skills/<slug>`), a structured hands-on `BuildLabView` card, `unslop` content enforcement, Vitest + Playwright test suites, and Lesson `1.1` (`why-skills-exist`) working end to end.

## Rules

1. **Package manager.** Use **`pnpm` only** (`pnpm install`, `pnpm build`, `pnpm test`, `pnpm e2e`). Never run `npm`, `npx`, `yarn`, or `bun`.
2. **Looseleaf and ink foundation.** Copy the MIT-licensed Looseleaf UI components and ink engine cleanly from `/Users/mini4/Projects/system-design`:
   - `LICENSE`, `components.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `public/favicon.svg`, `src/vite-env.d.ts`
   - `src/lib/**` (`src/lib/ink/**`, `src/lib/utils.ts`, `src/lib/field-class.ts`, `src/lib/menu-styles.ts`)
   - `src/components/ui/**` (all Looseleaf components unchanged)
   - `src/hooks/**`
   - `src/styles/theme.css` and `src/index.css`
   - `src/theme/**` (including `theme.test.ts` and `contrast.test.ts`)
   Do not modify `src/lib/ink/**` or `src/components/ui/**`.
3. **Plain prose (`unslop`).** Read `Instructions.md` before writing any UI copy or lesson text. Zero em dashes (`—`), zero en dashes (`–`), zero spaced hyphen dashes (` - `) in prose, zero curly quotes (`“ ” ‘ ’`), zero decorative emojis, sentence-case headings only, and zero banned AI filler words.

## Files to create or adapt

### 1. Root config files

- `package.json`: `"name": "ai-swe"`, `"version": "0.1.0"`, `"private": true`, `"type": "module"`, scripts:
  - `"dev": "vite"`
  - `"build": "tsc -b && vitest run src/content && vite build"`
  - `"preview": "vite preview"`
  - `"test": "vitest run"`
  - `"test:watch": "vitest"`
  - `"e2e": "playwright test"`
  Use the same dependency and devDependency versions as `/Users/mini4/Projects/system-design/package.json`.
- `vite.config.ts`: identical to `/Users/mini4/Projects/system-design/vite.config.ts` (`base: "./"`, manual chunks `vendor` and `ink`, `@` alias to `./src`, Vitest `environment: "node"`, `include: ["src/**/*.test.ts"]`).
- `playwright.config.ts`: Chromium against `http://localhost:4173` (`pnpm build && pnpm preview --port 4173 --strictPort`) and base-path check on `http://localhost:4174/ai-swe/` (`pnpm preview --port 4174 --strictPort --base /ai-swe/`).
- `index.html`: title `"AI SWE"`, meta description `"Learn AI software engineering step by step with hand-drawn Looseleaf diagrams, build labs, and quizzes."`, dark/light theme boot script matching `/Users/mini4/Projects/system-design/index.html`.

### 2. Scene engine (`src/scene/`) with 13 AI-agent runtime node shapes

Copy `layout.ts`, `layout.test.ts`, `timeline.ts`, `timeline.test.ts`, `player.ts`, `player.test.ts`, `ScenePlayer.tsx`, `scene.css`, and `index.ts` from `/Users/mini4/Projects/system-design/src/scene/`, and implement AI-SWE's 13 `NodeKind` shapes in `src/scene/model.ts` and `src/scene/ink.ts`:

```ts
export type NodeKind =
  | "user"
  | "agent"
  | "subagent"
  | "context"
  | "catalog"
  | "skill"
  | "refs"
  | "script"
  | "fs"
  | "rules"
  | "hook"
  | "mcp"
  | "eval"

export type NodeRole =
  | "outside"
  | "agent"
  | "memory"
  | "index"
  | "skill"
  | "docs"
  | "exec"
  | "guard"
  | "eval"

export const NODE_ROLE: Readonly<Record<NodeKind, NodeRole>> = {
  user: "outside",
  agent: "agent",
  subagent: "agent",
  context: "memory",
  catalog: "index",
  skill: "skill",
  refs: "docs",
  script: "exec",
  fs: "exec",
  rules: "guard",
  hook: "guard",
  mcp: "memory",
  eval: "eval",
}
```

In `src/scene/ink.ts`, map `ROLE_PAINT`:
```ts
export const ROLE_PAINT: Readonly<Record<NodeRole, PaintKey>> = {
  outside: "pencil",
  agent: "grass",
  memory: "sky",
  index: "lemon",
  skill: "tangerine",
  docs: "grape",
  exec: "teal",
  guard: "tomato",
  eval: "bubblegum",
}
```

Draw distinct, recognizable hand-drawn shapes inside the `100 x 66` unit `Pad` for all 13 `NodeKind`s:
- `user`: laptop screen + base keyboard (`rect(22, 8, 56, 38)` + base trapezoid + prompt chevron `>` and `_` inside screen).
- `agent`: rounded/beveled agent head (`rect(24, 14, 52, 44)`), top antenna (`seg(50, 4, 50, 14)` + `dot(50, 4, 2.5)`), two `dot` eyes (`38, 31` and `62, 31`), and pencil wave/bar mouth (`seg(38, 46, 62, 46)`).
- `subagent`: parent stem entering left (`seg(8, 33, 28, 33)`), branching fork into two right-hand paths (`[28, 33] -> [40, 18]` and `[28, 33] -> [40, 48]`), and a compact child agent box (`rect(40, 14, 46, 38)`) with two `dot` eyes.
- `context`: vertical context-meter frame (`rect(24, 6, 52, 54)`) with 4 stacked horizontal token bar strips inside (`rect(30, 13, 40, 7)`, `rect(30, 24, 34, 7)`, `rect(30, 35, 26, 7)`, and pencil empty slot `rect(30, 46, 40, 7)`).
- `catalog`: index-card file box (`rect(16, 20, 68, 40)`) with 3 staggered top index tabs (`[20, 20]..[36, 12]`, `[38, 20]..[54, 12]`, `[56, 20]..[72, 12]`) and pencil label lines on the front card.
- `skill`: `SKILL.md` page with dog-eared top-right corner (`[[24, 6], [64, 6], [76, 18], [76, 60], [24, 60], [24, 6]]` + fold `[[64, 6], [64, 18], [76, 18]]`), frontmatter separator line (`seg(30, 24, 68, 24)`), and 3 step lines with tiny leading dots.
- `refs`: 3 stacked reference sheets offset (`[[36, 6], [78, 6], [78, 48]]`, `[[30, 11], [72, 11], [72, 53]]`, front filled `rect(24, 16, 42, 44)`) with 3 horizontal pencil lines on the front sheet.
- `script`: terminal window (`rect(16, 10, 68, 46)`), header bar (`seg(16, 21, 84, 21)`), chevron `>` (`[[26, 31], [34, 37], [26, 43]]`), underscore (`seg(38, 43, 50, 43)`), and a small gear or lightning bolt on the right.
- `fs`: folder tab + body (`[[16, 16], [40, 16], [46, 23], [84, 23], [84, 58], [16, 58], [16, 16]]`) with two inner pencil document lines.
- `rules`: clipboard (`rect(24, 12, 52, 48)`) with top clip (`rect(38, 6, 24, 9)`) and 3 horizontal rule lines with leading solid dots.
- `hook`: shield (`[[50, 6], [76, 14], [76, 32], [70, 46], [50, 60], [30, 46], [24, 32], [24, 14], [50, 6]]`) with a bold checkmark `[[38, 33], [47, 42], [63, 24]]`.
- `mcp`: two-prong connector plug on left (`rect(16, 20, 28, 26)` + two prongs `seg(44, 27, 54, 27)` and `seg(44, 39, 54, 39)` + cable `seg(6, 33, 16, 33)`) mating with socket block on right (`rect(56, 16, 28, 34)` + cable `seg(84, 33, 94, 33)`).
- `eval`: scorecard frame (`rect(20, 8, 60, 50)`) with 3 ascending vertical chart bars (`rect(30, 38, 8, 14)`, `rect(44, 28, 8, 24)`, `rect(58, 18, 8, 34)`) and a small check mark at top left.

Update `src/scene/fixtures.ts`, `src/scene/ink.test.ts` (asserting every single `NodeKind` renders valid SVG with `data-layer="rest"`, `"focus"`, and `"invalid"` and distinct role paints), `src/scene/timeline.test.ts`, `src/scene/layout.test.ts`, and `src/scene/model.typetest.ts` to use the new `NodeKind`s (`user`, `agent`, `skill`, `context`, etc.).

### 3. Content pipeline (`src/content/`)

- `src/content/sources.ts`: mirrors `docs/sources.md` with the 6 repositories (`agentskills/agentskills`, `vercel-labs/skills`, `openai/codex`, `google-gemini/gemini-cli`, `anthropics/skills`, `vercel-labs/agent-skills`), `SourceRef` allowing only `use: "link"`, and `parseSourcesTable`. Include `sources.test.ts` and `license.typetest.ts`.
- `src/content/prose.ts`, `prose.test.ts`, `prose.typetest.ts`: copy from `/Users/mini4/Projects/system-design/src/content/` (supports `##`, `###`, paragraphs, `- ` and `1. ` lists, `> note:`, `> tradeoff:`, `> pitfall:` callouts, fenced code blocks ```` ```lang ````, inline `` `code` ``, `*em*`, `**strong**`, `[text](https://...)` or `[text](#/...)` links, and `${cue("stepId", "text")}`).
- `src/content/quiz.ts`, `quiz.test.ts`: copy from `/Users/mini4/Projects/system-design/src/content/` and tighten `checkQuiz` so every wrong option (`option.correct !== true`) on `"choice"` and `"multi"` questions is required to have a non-empty `why` explanation string (`question ${n}: wrong option needs a why explanation`).
- `src/content/curriculum.ts` and `curriculum.test.ts`:
  - Define `MODULES`:
    ```ts
    export const MODULES = [
      {
        id: "skills",
        title: "Agent skills",
        status: "live",
        summary: "Know, learn, and build portable SKILL.md packages with references, scripts, isolation, evals, and security.",
      },
      {
        id: "mcp",
        title: "Model Context Protocol",
        status: "planned",
        summary: "Design and connect tool, resource, and prompt servers across coding agents.",
      },
      {
        id: "agents",
        title: "AI agent loops",
        status: "planned",
        summary: "Build reliable tool loops, context compaction, subagent orchestration, and recovery.",
      },
    ] as const
    export type ModuleId = (typeof MODULES)[number]["id"]
    export type LiveModuleId = Extract<(typeof MODULES)[number], { readonly status: "live" }>["id"]
    ```
  - Define `TRACKS` for the 7 chapters of Module 1 (`foundations`, `authoring`, `architecture`, `execution`, `patterns`, `evals`, `production`) matching `implementation.md`.
  - Support `curriculum.bySlug` and `neighbors(curriculum, slug)` just like `system-design`.
- `src/content/lesson.ts`:
  ```ts
  export type LessonTier = "Beginner" | "Intermediate" | "Advanced" | "Mastery"

  export interface BuildLab {
    readonly title: string
    readonly goal: string
    readonly artifact: string
    readonly starter?: {
      readonly label: string
      readonly lang: string
      readonly code: string
    }
    readonly steps: readonly [string, string, ...string[]]
    readonly check: {
      readonly command: string
      readonly expects: string
    }
  }
  ```
  Include `module?: LiveModuleId` (defaults to `"skills"`), `tier: LessonTier`, and `lab: BuildLab` on `LessonInput`, `LessonDraft`, and `Lesson`. Validate `lab` inside `defineLesson` (non-empty `title`, `goal`, `artifact`, `steps.length >= 2`, non-empty `check.command` and `check.expects`).
- `src/content/author.ts`: exports `defineLesson`, `defineScene`, `md` (the only import allowed in `src/content/lessons/*/lesson.ts`, enforced by `src/boundaries.test.ts`). Include `authoring.typetest.ts`.
- `src/content/unslop.ts` and `src/content/unslop.test.ts`:
  Write a clean `checkUnslop(text: string, label: string): string[]` helper and run it in `src/content/content.test.ts` over every lesson's title, summary, prose non-code blocks, scene step captions, `lab` text fields (excluding `lab.starter.code` and `lab.check.command`), and quiz prompts/options/explanations. Check for:
  - em dashes (`\u2014`) and en dashes (`\u2013`)
  - spaced hyphen-as-dash (` - `)
  - curly quotes (`\u201c`, `\u201d`, `\u2018`, `\u2019`)
  - banned filler vocabulary (`crucial`, `delve`, `enduring`, `enhance`, `fostering`, `garner`, `interplay`, `intricate`, `landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`, `utilize`, `leverage`, `facilitate`, `numerous`, `substrate`, `paradigm`, `modality`, `flywheel`, `north star`, `serves as`, `stands as`, `boasts`)
  Also check in `content.test.ts` that every lesson has at least 5 quiz questions, summary under 160 chars, zero `lintLayout` errors, and every scene step after the first is cued in `lesson.body.cues`.

### 4. Progress, Search, Router, and Looseleaf Views (`src/progress/`, `src/search/`, `src/app/`)

- `src/progress/progress.ts`, `index.ts`, `progress.test.ts`:
  - `STORAGE_KEY = "aiswe.progress"`
  - Add `readonly labDoneAt?: number` to `LessonFacts` and `{ readonly kind: "lab-done"; readonly slug: string; readonly at: number }` to `Fact`. Merge `labDoneAt` via `Math.min` in `mergeLesson` and check equality in `sameFacts`. Expose `labDone(slug: string): boolean` from `useProgress()`. Passing the quiz (`bestQuiz.correct / bestQuiz.total >= PASS_RATIO`) still defines `statusOf(...) === "done"`, while `labDoneAt` alone marks `"started"` if `"new"`.
- `src/search/search.ts`, `index.ts`, `search.test.ts`:
  - Add `{ readonly kind: "lab"; readonly anchor: "build-lab" }` to `SearchDoc`. Index each lesson's `lab` (`addField(w, lesson.lab.title, 3)`, `addField(w, lesson.lab.artifact, 3)`, `addField(w, lesson.lab.goal, 1)`).
- `src/app/routes.ts` and `routes.test.ts`:
  - Canonical hash routes:
    - `#/` -> `{ name: "home" }`
    - `#/skills/<slug>` -> `{ name: "lesson", module: "skills", slug }`
    - `#/skills/<slug>/<section>` -> `{ name: "lesson", module: "skills", slug, section }`
    - `#/skills/<slug>/step/<step>` -> `{ name: "lesson", module: "skills", slug, step }`
    - Unknown modules (such as `#/mcp/foo` while `mcp` is planned) or malformed paths -> `{ name: "not-found", path }`.
- `src/app/ProseView.tsx`:
  - Render `callout` blocks inside a styled box (`border-l-4` or Looseleaf `<Paper stock="slip" tilt={false}>`) with `<Badge variant="outline">` displaying `Note`, `Trade-off`, or `Pitfall` and `data-callout={block.kind}`.
  - Render fenced `code` blocks inside a clean `<div className="my-4 overflow-hidden rounded-sm border border-line bg-pad">` with an optional small top label strip when `block.lang !== ""` and `<pre data-lang={block.lang} className="overflow-x-auto p-4 text-sm leading-relaxed"><code>{block.v}</code></pre>` so `SKILL.md` examples and file trees never cause horizontal page overflow on 390px screens.
- `src/app/BuildLabView.tsx`:
  - Render `<section id="build-lab" data-testid="build-lab" className="space-y-4">`:
    - `<H2>Build it yourself</H2>`
    - Wrap the lab card in `<Paper stock="graph" tilt={false} className="relative space-y-4 p-6">` with a decorative `<Tape seed={`${slug}:lab`} color="teal" className="mx-auto -mt-9 mb-2" />`.
    - Header with `<Badge variant="secondary">Hands-on lab</Badge>`, `<InlineCode>{lab.artifact}</InlineCode>`, `<H3>{lab.title}</H3>`, and `<P>{lab.goal}</P>`.
    - If `lab.starter` is provided, render its `label` and code block cleanly with `overflow-x-auto`.
    - Ordered `<List ordered>` of `lab.steps`.
    - Verification block showing `Command` (`lab.check.command` in `<code>`) and `Expected result` (`lab.check.expects`).
    - Interactive `<Checkbox data-testid="lab-done-checkbox" checked={labDone(slug)} onCheckedChange={...} />` (note: once checked, `labDoneAt` is monotonic in the join-semilattice, or show `"Completed on this device"` / disable unchecking or support recording `lab-done` cleanly — keep the join-semilattice monotonic: if `labDone(slug)` is false, checking records `{ kind: "lab-done", slug, at: Date.now() }`; when `labDone(slug)` is true, render checked state with label `"Verified locally on this device"`!).
- `src/app/Shell.tsx`, `HomePage.tsx`, `LessonPage.tsx`, `SearchPalette.tsx`, `NotFoundPage.tsx`, `ThemeToggle.tsx`, `App.tsx`, `link-class.ts`:
  - Use Looseleaf components (`Paper`, `IndexCard`, `Tape`, `Badge`, `Callout`, `Sidebar`, `Sheet`, `Breadcrumb`, `Progress`, `CommandDialog`, `AlertDialog`).
  - In `Shell.tsx`, brand title is `"AI SWE"` with subtitle/badge `"Agent skills"`.
  - In `HomePage.tsx`:
    - Hero `<H1>AI SWE</H1>` + `<Lead>` introducing Module 1 (`Agent skills`) and the multi-module roadmap.
    - Module strip (`data-testid="modules"`) rendering Looseleaf `<IndexCard>`s for `MODULES`: `"Agent skills"` marked `<Badge>Live · Module 1</Badge>` and `"Model Context Protocol"` + `"AI agent loops"` with `<Tape>` and `<Badge variant="outline">Coming soon</Badge>`.
    - Progress summary (`data-testid="progress-summary"`), Continue card (`data-testid="next-lesson"`), 4 `"How a lesson works"` Looseleaf `<IndexCard>`s (`Read`, `Watch`, `Build`, `Check`), `"Who this module is for"` (5 outcomes), and Chapter tracks (`data-testid="track"` / `data-testid="lesson-card"` showing `lesson.tier` badge and `{lesson.minutes} min`).
  - In `LessonPage.tsx`:
    - Include `"Build it yourself"` (`#build-lab`) and `"Quiz"` (`#quiz`) in the sticky `"On this page"` TOC alongside `lesson.headings`!
    - Render `<ScenePlayer />`, `<ProseView prose={lesson.body} />`, `<BuildLabView slug={lesson.slug} lab={lesson.lab} />`, `<QuizView slug={lesson.slug} quiz={lesson.quiz} />`, `Further reading`, and `Lesson navigation`.
  - In `SearchPalette.tsx`, support all 4 `DocKind`s (`Lessons`, `Sections`, `Build labs`, `Diagram steps`) routing via `href(...)`.

### 5. Seed Lesson `1.1` (`src/content/lessons/why-skills-exist/lesson.ts`)

Write Lesson `1.1` (`The repeated prompt problem`, slug `why-skills-exist`, `track: "foundations"`, `order: 1`, `tier: "Beginner"`) in 1,000 to 1,400 words of crisp, original, `unslop`-clean prose:
- **Opening problem.** A developer working on a small web app pastes the same 85-line database migration checklist into chat every time a table changes. To stop pasting it, they copy it into `AGENTS.md`, then add 14 more checklists for releases, CSS tokens, translations, and incident reports until `AGENTS.md` hits 16,000 tokens. Now a one-line prompt to rename a local variable `count` to `total` pays 16,000 tokens on every turn, latency climbs, and the model misses rules buried in the middle.
- **Core concepts & trade-offs.**
  - Separating **always-true repo facts** (`pnpm` only, directory layout, test command — belong in a short `AGENTS.md` under ~50 lines) from **task-specific procedures** (migration runbooks, release steps, prose editing — belong in Agent Skills).
  - Token arithmetic: 16,000 startup tokens across a 30-turn coding session burns 480,000 input tokens of mostly irrelevant checklists, compared to a 400-token `AGENTS.md` (12,000 tokens across 30 turns) plus loading one 1,200-token skill only during the turns that actually run a migration.
  - What an Agent Skill is on disk: a folder centered on `SKILL.md` that stays out of the working prompt until needed.
  - Include a clean fenced code block showing the split directory tree (`AGENTS.md` + `.agents/skills/db-migration/SKILL.md`, `.agents/skills/cut-release/SKILL.md`, `.agents/skills/i18n-sync/SKILL.md`).
- **Failure modes.** Stuffing runbooks into `AGENTS.md` (conflicting rules leak across tasks, e.g., release tag rules interfering with a hotfix draft) vs keeping workflows in private chat snippets (zero Git history, teammates run stale steps, no code review).
- **Public case study.** Anthropic's October 2025 engineering post *Equipping agents for the real world with Agent Skills* and the `agentskills.io` open standard stewarded under the Agentic AI Foundation alongside OpenAI and Block, showing why general-purpose coding agents converged on filesystem folders with `SKILL.md` instead of giant monolithic system prompts.
- **Scene (`defineScene`, 8 steps, zero edge crossings!).** Place nodes carefully on integer grid coordinates so no edge crosses an intermediate node! Example clean 2-row grid:
  - `user`: `{ kind: "user", label: "Developer", at: [0, 0] }`
  - `rules`: `{ kind: "rules", label: "AGENTS.md", at: [2, 0] }`
  - `context`: `{ kind: "context", label: "Context window", at: [4, 0] }`
  - `agent`: `{ kind: "agent", label: "Coding agent", at: [6, 0] }`
  - `fs`: `{ kind: "fs", label: "App files", at: [6, 1] }`
  - `dbSkill`: `{ kind: "skill", label: "db-migration", at: [2, 1], hidden: true }`
  - `relSkill`: `{ kind: "skill", label: "cut-release", at: [4, 1], hidden: true }`
  Double-check every `s.send(from, to, ...)` pair so NO straight segment passes through another node's cell (for instance, `user [0,0] -> rules [2,0]`, `rules [2,0] -> context [4,0]`, `context [4,0] -> agent [6,0]`, `agent [6,0] -> fs [6,1]`, `dbSkill [2,1] -> context [4,0]`, `relSkill [4,1] -> context [4,0]`; note `user [0,0] -> context [4,0]` WOULD cross `rules [2,0]`, so send `user -> agent` only if `[2,0]`/`[4,0]` aren't collinear, OR place `user` at `[0, 1]` so `user [0,1] -> context [4,0]` and `rules [2,0] -> context [4,0]` never cross any node!). `lintLayout` in `content.test.ts` will verify 0 crossings!
  Cue steps 2 through 8 in the prose with `${cue(...)}`.
- **Build lab (`lab`).**
  - `title`: `"Split a bloated AGENTS.md into repo rules and skill folders"`
  - `artifact`: `"AGENTS.md and .agents/skills/*/SKILL.md"`
  - Include a realistic `starter` markdown snippet showing a mixed `AGENTS.md` with repo facts (`pnpm`, `vitest`) tangled with 3 multi-step checklists (`db-migration`, `cut-release`, `incident-postmortem`), 4 concrete `steps` to separate them on disk, and a `check` command (`wc -l AGENTS.md && ls -1 .agents/skills/*/SKILL.md`) with expected output (`AGENTS.md under 25 lines and three SKILL.md paths printed`).
- **Quiz (`quiz`).** 6 questions (`choice`, `multi`, `order`) testing:
  1. Sorting concrete lines between `AGENTS.md` and skills (`multi`).
  2. Token cost calculation over a 30-turn session (`choice`).
  3. Why compliance drops when 15 unrelated checklists live in `AGENTS.md` (`choice`).
  4. Failure mode of personal chat-snippet libraries vs repo skills (`choice`).
  5. Ordering the evolution from ad-hoc chat paste to bloated `AGENTS.md` to on-demand `SKILL.md` folders (`order` or workflow steps).
  6. What belongs in `AGENTS.md` even after adopting skills (`choice`).
  Every wrong option must include a clear, `unslop`-clean `why` explanation, and add a unit test in `src/content/lessons/why-skills-exist/lesson.test.ts` proving the intended answer key scores `6/6`!
- **Sources (`sources`).** Use verified canonical URLs:
  - `{ use: "link", repo: "agentskills/agentskills", title: "Agent Skills open specification repository", url: "https://github.com/agentskills/agentskills" }`
  - `{ use: "link", title: "Agent Skills specification", url: "https://agentskills.io/specification" }`
  - `{ use: "link", title: "Anthropic: Equipping agents for the real world with Agent Skills", url: "https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills" }`
  - `{ use: "link", title: "Claude Code documentation: Extend Claude with skills", url: "https://code.claude.com/docs/en/skills" }`

### 6. Playwright E2E tests (`e2e/`)

Create focused, deterministic Playwright tests using `e2e/fixtures.ts` (`gotoReady` + zero `consoleErrors`):
- `e2e/smoke.spec.ts`: boots `#/` on both port `4173` and subpath `http://localhost:4174/ai-swe/` with 0 console errors.
- `e2e/home.spec.ts`: renders AI SWE modules (`Agent skills` live, `Model Context Protocol` and `AI agent loops` coming soon), progress count `0 of 1 lessons done`, and navigates to `#/skills/why-skills-exist`.
- `e2e/routing.spec.ts`: unknown routes (`#/unknown`, `#/mcp/transports`) render `NotFoundPage` with link back home; `#/skills/why-skills-exist` renders lesson.
- `e2e/lesson.spec.ts`:
  - Clicking a prose `[data-cue]` highlights it and jumps `[data-testid="scene"]` to that `data-step-id`.
  - Next / Prev buttons advance `[data-testid="step-count"]`.
  - Checking `[data-testid="lab-done-checkbox"]` inside `[data-testid="build-lab"]` persists across `page.reload()`.
  - Completing the quiz with the right answers shows `6/6` Passed and updates home/sidebar status to `done` across reload.
  - Search palette (`[data-testid="search-open"]`) finds lesson, section, build lab, and diagram step results.
  - Mobile viewport `390 x 844` on `#/` and `#/skills/why-skills-exist` has `document.documentElement.scrollWidth <= 390` (zero horizontal overflow).

## Verification checklist before finishing

Run all three commands and paste their exact exit codes and summary counts in your final report:
1. `pnpm build`
2. `pnpm test`
3. `pnpm e2e`
