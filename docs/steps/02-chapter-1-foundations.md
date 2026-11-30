# Step 02: Chapter 1 complete (Lessons 1.2, 1.3, and 1.4)

## Goal

Complete **Chapter 1. Why skills exist and how agents load them** (`track: "foundations"`) by implementing Lessons `1.2`, `1.3`, and `1.4` alongside their unit answer-key tests and Chapter 1 Playwright e2e coverage.

## Rules

1. Use **`pnpm` only** (`pnpm build`, `pnpm test`, `pnpm e2e`).
2. Lessons may only import from `@/content/author` (`defineLesson`, `defineScene`, `md`).
3. Remember `prose.ts` intentionally rejects Markdown pipe tables (`| col |`), images (`![`), and raw HTML (`<tag>`) outside fenced code blocks. Put directory trees, YAML snippets, and comparison tables inside fenced ```` ```text ```` or ```` ```yaml ```` blocks.
4. Every lesson must pass `src/content/content.test.ts` (`checkUnslop` with zero dashes/curly quotes/banned AI words, sentence-case headings, `lintLayout` with zero edge-node crossings, every step after step 0 cued in prose, summary < 160 chars, >= 5 quiz questions, and every wrong option explaining `why`).

## Files to create or update

### 1. Lesson `1.2`: `src/content/lessons/progressive-disclosure/lesson.ts` + `lesson.test.ts`

- **Metadata**:
  - `title`: `"Progressive disclosure and the context budget"`
  - `summary`: `"How coding agents split skills across three loading tiers so 50 installed skills cost a few thousand startup tokens instead of 100,000."`
  - `track`: `"foundations"`, `order`: `2`, `tier`: `"Beginner"`
  - `tags`: `["progressive disclosure", "context window", "token budget", "catalog", "SKILL.md", "references", "scripts"]`
- **Prose (`1,100–1,450` words)**:
  - **Opening problem.** A team installs 50 skills covering tests, docs, cloud deploys, PDFs, and SQL. Reading all 50 `SKILL.md` files on session start would burn roughly 100,000 tokens before the developer types a single character.
  - **Three-level loading architecture**:
    - **Level 1. Catalog metadata.** Only `name` and `description` load at startup (~50 to 150 tokens per skill; ~4,500 tokens for 50 skills). Explain catalog caps with real numbers: OpenAI Codex budgets roughly 2% of the context window, or around 8,000 to 10,000 characters, for skill discovery metadata.
    - **Level 2. `SKILL.md` body.** Loaded into context only when a prompt matches the description or names the skill. Keep under 500 lines (~1,500 to 5,000 tokens).
    - **Level 3. On-demand `references/`, `assets/`, and `scripts/`.** Reference files stay on disk unless a specific branch needs them. Executing a script runs in a subprocess: neither the script's source code nor multi-megabyte input files enter the context window, only stdout!
  - Include a fenced ```` ```text ```` block showing the `pdf/` skill tree annotated with Level 1, Level 2, and Level 3 token costs.
  - **Failure modes**: 800-character descriptions exhausting the Level 1 catalog cap and dropping later skills; 2,500-line monolith `SKILL.md` files blowing Level 2; instructing `"Read scripts/extract.py"` instead of `"Run python3 scripts/extract.py"`.
  - **Public case study**: Anthropic's `pdf` skill in `anthropics/skills` (`SKILL.md` stays concise, links `forms.md` and `reference.md` only when filling forms or debugging advanced cases, and runs Python scripts to extract PDF form field JSON outside the context window).
  - Include at least two callouts (`> tradeoff:` and `> pitfall:`).
- **Scene (8 steps, zero edge crossings)**:
  Use clean non-crossing coordinates:
  - `user`: `{ kind: "user", label: "Developer", at: [0, 1] }`
  - `catalog`: `{ kind: "catalog", label: "Skill catalog", at: [2, 0] }`
  - `context`: `{ kind: "context", label: "Context window", at: [4, 0] }`
  - `agent`: `{ kind: "agent", label: "Coding agent", at: [6, 0] }`
  - `skill`: `{ kind: "skill", label: "pdf/SKILL.md", at: [2, 1], hidden: true }`
  - `refs`: `{ kind: "refs", label: "forms.md", at: [4, 1], hidden: true }`
  - `script`: `{ kind: "script", label: "extract_fields.py", at: [6, 1], hidden: true }`
  - `fs`: `{ kind: "fs", label: "tax-form.pdf", at: [6, 2] }`
  Walk through: (1) startup catalog load `+900 tok`, (2) user prompt `"Fill out tax-form.pdf"`, (3) Level 2 `pdf/SKILL.md` load `+1,400 tok`, (4) Level 3 `forms.md` load `+800 tok` while other references stay on disk, (5) `agent` invokes `extract_fields.py`, (6) `script` reads 3 MB `tax-form.pdf` outside context, (7) `script` returns 90-token field JSON to `context`, (8) pitfall comparison note showing monolith vs progressive total (`3,190 tok` vs `100,000 tok`). Cue steps 2..8 in prose!
- **Build lab**:
  - `title`: `"Split an 800-line skill across Levels 1, 2, and 3"`
  - `artifact`: `".agents/skills/api-migration/SKILL.md, references/endpoints.md, scripts/check_routes.py"`
  - Include a `starter` snippet, 4 concrete `steps`, and `check` (`wc -c ... && wc -l ...`) verifying Level 2 stays under 180 lines.
- **Quiz + `lesson.test.ts`**: 6 questions (token calculation across 40 skills, Level 1/2/3 ordering, "Run vs Read" script mistake, Level 1 catalog overflow symptom, and selective reference loading) + test proving the answer key scores `6/6`.
- **Sources**: `agentskills/agentskills`, `https://agentskills.io/specification`, `anthropics/skills`, `https://learn.chatgpt.com/docs/build-skills`.

---

### 2. Lesson `1.3`: `src/content/lessons/skills-vs-everything-else/lesson.ts` + `lesson.test.ts`

- **Metadata**:
  - `title`: `"Skills versus rules, hooks, subagents, and MCP"`
  - `summary`: `"How to choose between AGENTS.md rules, SKILL.md playbooks, deterministic hooks, isolated subagents, and MCP tool servers."`
  - `track`: `"foundations"`, `order`: `3`, `tier`: `"Beginner"`
  - `tags`: `["AGENTS.md", "CLAUDE.md", "hooks", "subagents", "MCP", "architecture", "decision matrix"]`
- **Prose (`1,100–1,450` words)**:
  - **Opening problem.** An engineer writes a `no-secrets` skill saying `"Before every git commit, scan staged files for API keys."` For four days it works. On Friday, 45 turns into debugging a production outage, the agent runs `git commit` directly without activating `no-secrets`, and an AWS secret key is pushed to GitHub.
  - **The 5 mechanisms and when to pick each**:
    1. **Rules (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`)**: Short, always-on constraints (`pnpm` only, repo test commands). Paid on every turn.
    2. **Skills (`SKILL.md`)**: On-demand procedural playbooks loaded when matching a task. Advisory (~90–95% compliance, guided by model judgment).
    3. **Hooks (`hooks.json`, `settings.json`)**: Deterministic shell commands fired automatically at lifecycle events (`PreToolUse`, `PostToolUse`, `Stop`). Non-zero exit blocks execution 100% of the time with zero model discretion.
    4. **Subagents**: Isolated child context windows with custom tool boundaries (`Edit`/`Write` disabled for read-only reviewers) so heavy multi-file exploration doesn't bloat the main thread.
    5. **MCP servers**: External system connectors over the Model Context Protocol (GitHub, Postgres, Sentry, browser preview). MCP gives the agent hands to reach external systems; skills teach the procedure for using those hands safely.
  - Include a fenced ```` ```text ```` decision matrix showing Trigger, Determinism, Token Cost, and Best Use for all 5.
  - **Failure modes**: Relying on a skill for mandatory pre-commit/security blocking; building a full MCP server just to wrap a 20-line local script; stuffing procedural playbooks into `AGENTS.md`.
  - **Public case study**: How the `system-design` web app combined `Instructions.md` (`pnpm` rule), `pstack` skills (`/architect`, `tdd`, `/unslop`), a read-only `comment-sicko` subagent, and T3 Code MCP tools (`delegate_task` and browser preview).
- **Scene (8 steps, zero edge crossings)**:
  Hub-and-spoke layout around `agent`:
  - `agent`: `{ kind: "agent", label: "Coding agent", at: [2, 1] }`
  - `rules`: `{ kind: "rules", label: "AGENTS.md", at: [0, 0] }`
  - `skill`: `{ kind: "skill", label: "SKILL.md", at: [2, 0] }`
  - `hook`: `{ kind: "hook", label: "PreToolUse hook", at: [4, 0] }`
  - `subagent`: `{ kind: "subagent", label: "Read-only subagent", at: [0, 2] }`
  - `mcp`: `{ kind: "mcp", label: "MCP server", at: [2, 2] }`
  - `fs`: `{ kind: "fs", label: "Git repo", at: [4, 2] }`
  Walk through routing each of the 5 tasks to its proper box, replaying the Friday AWS-key failure when routed to `skill` instead of `hook`, then showing `hook` deterministically blocking the commit before `fs`!
- **Build lab**:
  - `title`: `"Move a mandatory secret check from a skill into a hook plus remediation skill"`
  - `artifact`: `"scripts/block_secrets.sh and .agents/skills/rotate-secret/SKILL.md"`
- **Quiz + `lesson.test.ts`**: 6 scenario-based decision questions + test proving `6/6`.
- **Sources**: `https://code.claude.com/docs/en/skills`, `https://agentskills.io/home`, `https://geminicli.com/docs/cli/skills/`, `openai/codex`.

---

### 3. Lesson `1.4`: `src/content/lessons/skill-discovery-and-paths/lesson.ts` + `lesson.test.ts`

- **Metadata**:
  - `title`: `"Where skills live and how clients discover them"`
  - `summary`: `"How coding agents scan directories from your working folder up to home, resolve name collisions, and share one skill folder across clients and worktrees."`
  - `track`: `"foundations"`, `order`: `4`, `tier`: `"Beginner"`
  - `tags`: `["discovery", ".agents/skills", ".claude/skills", ".cursor/skills", "precedence", "symlinks", "git worktree"]`
- **Prose (`1,100–1,450` words)**:
  - **Opening problem.** A developer writes `.claude/skills/release-notes/SKILL.md` and verifies it in Claude Code. A teammate opens the repo in Codex and Gemini CLI and sees nothing. Next, they symlink `.claude/skills` to a gitignored `vendor/` folder, open a new `git worktree`, and every skill disappears in Claude Code too.
  - **Cross-client path map** (in a fenced ```` ```text ```` table):
    - `.agents/skills/` and `~/.agents/skills/`: OpenAI Codex, Google Gemini CLI, Antigravity, OpenCode
    - `.claude/skills/` and `~/.claude/skills/`: Claude Code
    - `.cursor/skills/` and `~/.cursor/skills/`: Cursor
    - `.github/skills/`: GitHub Copilot
  - **Hierarchical walk and override precedence**: CWD -> ancestor folders up to `.git` root -> user-global home folder -> built-in skills. Workspace overrides user-global on name match, which overrides built-ins. Deduplication by resolved realpath so symlinked folders aren't double-counted.
  - **Symlinks and git worktrees**: Keep one committed source of truth in `.agents/skills/`, create relative symlinks (`ln -s ../.agents/skills .claude/skills`, never `/Users/...` absolute paths), and never gitignore the symlink target if git worktrees or CI need the skills!
  - **Failure modes**: Workspace copy silently shadowing edits made to `~/.agents/skills/`; absolute symlinks breaking on another machine or worktree; gitignored target folder missing in `git worktree`; forgetting session reload when frontmatter changes.
  - **Public case study**: The Day 1 setup of `system-design`, where `vendor/pstack/skills` worked in OpenCode via `opencode.jsonc`, was invisible in Claude Code until linked at `.claude/skills`, and broke isolated worktrees until `vendor/pstack` was un-gitignored and committed.
- **Scene (8 steps, zero edge crossings)**:
  - `fs`: `{ kind: "fs", label: "packages/api (CWD)", at: [0, 1] }`
  - `agent`: `{ kind: "agent", label: "Coding agent", at: [2, 1] }`
  - `skill`: `{ kind: "skill", label: ".agents/skills", at: [2, 0] }`
  - `refs`: `{ kind: "refs", label: "~/.agents/skills", at: [4, 0] }`
  - `catalog`: `{ kind: "catalog", label: "Active catalog", at: [4, 1] }`
  - `subagent`: `{ kind: "subagent", label: "Git worktree", at: [2, 2], hidden: true }`
  Walk through CWD walk, repo discovery, global scan, workspace shadowing global duplicate, relative `.claude/skills` symlink deduplicating cleanly, gitignored target failing with `down` cross in worktree, and committed `.agents/skills` succeeding in worktree!
- **Build lab**:
  - `title`: `"Wire a worktree-safe cross-client .agents/skills directory"`
  - `artifact`: `".agents/skills/repo-health/SKILL.md and .claude/skills"`
- **Quiz + `lesson.test.ts`**: 6 questions testing path discovery, shadowing precedence, relative vs absolute symlinks, worktree gitignore trap, and realpath deduplication + test proving `6/6`.
- **Sources**: `https://agentskills.io/specification`, `https://code.claude.com/docs/en/skills`, `https://learn.chatgpt.com/docs/build-skills`, `https://cursor.com/docs/skills`, `https://geminicli.com/docs/cli/skills/`.

---

### 4. Playwright Chapter 1 E2E updates (`e2e/`)

Update `e2e/home.spec.ts` and `e2e/lesson.spec.ts` so:
- Home page shows `0 of 4 lessons done` and all 4 Chapter 1 lesson cards in order (`why-skills-exist`, `progressive-disclosure`, `skills-vs-everything-else`, `skill-discovery-and-paths`).
- Prev/Next navigation walks cleanly across all 4 Chapter 1 lessons.
- Every Chapter 1 lesson renders on `390 x 844` mobile with `scrollWidth <= 390` and zero console errors.

## Verification checklist

Run and report exact outputs:
1. `pnpm build`
2. `pnpm test`
3. `pnpm e2e`
