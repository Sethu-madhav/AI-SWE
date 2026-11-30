# AI SWE learning platform and module 1 lesson plan

This document plans the lesson curriculum for **Module 1. Agent skills**, the first module in **AI SWE**, an interactive web app for software engineers learning to build with and build for AI coding agents.

Later modules in the same app will cover **Model Context Protocol**, **AI agent loops and tool design**, **Subagents and multi-agent systems**, **Context engineering**, **Evaluations**, and **Agent security and sandboxing**. Module 1 starts with **Agent skills** because skills are the fastest way a working engineer turns repeated prompting into versioned, testable engineering workflows.

## What carries over from the system design app

This project follows the architecture, writing rules, and step-by-step verification workflow proven in `system-design`.

- **Original writing only.** Every lesson is written in our own words. External repositories, official specifications, papers, and engineering blog posts appear strictly as verified further-reading links with `use: "link"`.
- **Plain prose.** Every heading, paragraph, diagram caption, and quiz explanation follows the `unslop` rules. Headings use sentence case. Sentences stay short, active, and concrete. Em dashes, parentheses in prose, mid-sentence colons, decorative emojis, and vague filler words are banned.
- **Typed single-file lessons.** Each lesson compiles as one TypeScript module exporting prose, a step-by-step animated ink diagram cued from phrases in the text, a hands-on build lab, and a decision quiz.
- **Looseleaf paper interface and ink stage.** The UI uses Looseleaf components and cached hand-drawn SVG recipes so diagrams play smoothly and respect reduced-motion settings.
- **Step-by-step verified delivery.** Nothing is built in one shot. Each platform piece and each lesson gets a written spec first, tests written before implementation, planted-bug checks to prove tests catch real faults, and human sign-off before merge.

## What changes for AI SWE and the skills module

Teaching engineers to build AI agent skills needs four additions beyond a system design reading app.

- **Multi-module routing and curriculum.** Routes include the module slug, such as `#/skills/progressive-disclosure` now and `#/mcp/transports` later. Progress lives under `aiswe.progress` in `localStorage` and groups tracks under modules so adding MCP or AI agents later requires zero migration.
- **Agent-native diagram box kinds.** Instead of load balancers and CDNs, the scene engine draws the parts of an agent runtime. The 13 box kinds are `user`, `agent`, `context`, `catalog`, `skill`, `refs`, `script`, `rules`, `hook`, `subagent`, `mcp`, `fs`, and `eval`. Diagrams can also show token counts and context-budget notes on any step.
- **Inspectable file trees and `SKILL.md` blocks.** Lessons render real skill directory layouts, YAML frontmatter, shell scripts, and evaluation JSON files in clean code blocks without allowing external images or raw HTML.
- **A hands-on build lab in every lesson.** Knowing concepts is only half the goal. Every lesson ends with a concrete skill artifact the learner writes, breaks, fixes, and verifies on disk, progressing from a 15-line `SKILL.md` file in Chapter 2 to an evaluated, security-scanned multi-skill repository in Chapter 7.

## Who this module is for

The reader is a software engineer who writes code every week and already uses an AI coding agent such as Claude Code, Codex, Cursor, OpenCode, Gemini CLI, or Antigravity. They know Git, the terminal, TypeScript or Python, and plain prompting. They have noticed that pasting long instructions into chat breaks down across sessions, team members, and different coding agents, and they want to engineer durable skills instead.

An engineer who finishes all 7 chapters can do 5 things.

1. Decide when a problem calls for an Agent Skill versus an `AGENTS.md` rule, a deterministic lifecycle hook, a subagent, or an MCP server.
2. Write portable `SKILL.md` packages that follow the open `agentskills.io` specification and load cleanly across Claude Code, Codex, Cursor, OpenCode, Gemini CLI, and Antigravity.
3. Structure multi-file skills with `references/`, `assets/`, and deterministic `scripts/` so the agent spends minimal context tokens while handling complex workflows reliably.
4. Control execution boundaries using invocation flags, `$ARGUMENTS`, `allowed-tools`, `disallowed-tools`, isolated subagent forks, lifecycle hooks, and MCP tool sequences.
5. Prove a skill works and stays safe using trigger evals, baseline versus with-skill benchmarks, blind A/B grading, and static security audits.

## Why the 7 chapters come in this order

Each chapter relies only on ideas taught in earlier chapters.

1. **Why skills exist and how agents load them** establishes the context-window problem, the three-level progressive disclosure model, how skills differ from rules, hooks, subagents, and MCP, and where agent clients find skill folders on disk.
2. **Anatomy of `SKILL.md` and your first skill** teaches the open specification, YAML frontmatter rules, how to write descriptions that route accurately, how to calibrate instruction specificity, and how manual slash invocation and arguments work.
3. **Multi-file skills with references, scripts, assets, and dynamic context** grows a single `SKILL.md` file into a modular folder. It needs Chapter 2 first because every extra folder plugs into `SKILL.md` instructions.
4. **Execution control with permissions, subagents, hooks, and MCP** governs what a running skill may touch, where its tokens live, how deterministic hooks enforce rules prompts miss, and how skills orchestrate MCP tools. It builds on the scripts and file layouts from Chapter 3.
5. **Architectural patterns for SWE skills** steps back from syntax to teach the five recurring skill designs used in real engineering teams, evidence-gated verification, and self-improving `/reflect` workflows.
6. **Testing, evaluating, and benchmarking skills** turns skill authoring into measurable engineering with trigger test splits, baseline comparisons, programmatic assertions, and blind rubric grading. You need real skills from Chapters 2 through 5 before measuring them.
7. **Security hardening, cross-agent packaging, and capstone** audits skills against prompt injection and supply-chain attacks, packages a single skill source for every major coding agent, and combines the full course into a three-skill production capstone.

## What every lesson contains

Every lesson is one self-contained page that takes 8 to 14 minutes to read and watch, plus 10 to 20 minutes if the reader completes the optional local build lab. Every lesson meets this bar.

- **Concrete opening problem.** The lesson starts with a small, realistic developer scenario where plain prompting or a naive setup fails, before naming any new concept.
- **Clear mechanism and real numbers.** It explains what the agent client actually reads from disk, injects into the prompt, or runs in a subprocess, citing real limits such as the 64-character `name` cap, the 1,024-character `description` cap, or Codex's rough 2% catalog budget.
- **Named options and trade-offs.** Every real design choice gets a name, when to pick it, and what it costs. Saying "it depends" without naming the deciding factor is never allowed.
- **Failure section.** Each lesson shows what breaks in practice, what symptom the developer sees in the transcript, and the exact fix.
- **Fact-checked public case study.** Every lesson examines a real, inspectable open-source skill, specification, engineering post, or security study, such as `anthropics/skills`, `agentskills/agentskills`, `vercel-labs/agent-skills`, OpenAI Codex documentation, `pstack`, or Snyk's *ToxicSkills* audit.
- **Cued animated diagram.** Each lesson has one diagram with 6 to 12 steps. Clicking a highlighted cue phrase in the text plays that exact step on the stage.
- **Hands-on build lab.** A short section titled "Build it yourself" specifies one concrete file or folder to build, the exact command or prompt to test it, and what passing output looks like.
- **Decision quiz.** Each quiz has 5 to 8 questions. Every wrong option explains why it fails. At least half the questions test an engineering decision rather than a definition.
- **Trusted further reading.** Each lesson links 3 to 6 authoritative primary sources.

---

## Chapter 1. Why skills exist and how agents load them

Track id `foundations`. Tier `Beginner`. This chapter explains what problem skills solve, how progressive disclosure protects the context window, when not to write a skill, and how coding agents locate skills on disk.

### 1.1 The repeated prompt problem

Slug `why-skills-exist`.

- **Opening problem.** Every time a developer adds a database table in a small web app, they paste the same 85-line migration checklist into chat. Tired of pasting it, they copy the checklist into `AGENTS.md`, then add 14 more team checklists for releases, CSS tokens, translations, and incident reports. Now `AGENTS.md` is 16,000 tokens long. Every one-line prompt to rename a local variable pays for all 16,000 tokens on every turn, and the model starts missing rules buried in the middle.
- **What you learn.** The difference between always-true repo facts and task-specific procedures. Why stuffing procedures into global instruction files wastes tokens, raises latency, and dilutes model attention across competing instructions. An Agent Skill is a folder centered on `SKILL.md` that stays off the prompt until a task needs it. The lesson also traces how the open Agent Skills format started at Anthropic in October 2025 and moved into the vendor-neutral Agentic AI Foundation alongside OpenAI and Block.
- **Failure modes.** Putting procedural runbooks in `AGENTS.md` so unrelated turns inherit conflicting rules, and keeping team workflows in personal chat snippets that drift across teammates without code review.
- **Public case study.** Anthropic's engineering post *Equipping agents for the real world with Agent Skills* and the `agentskills.io` open specification, showing why filesystem folders beat monolithic system prompts for general-purpose coding agents.
- **Animated diagram.** Early steps show a user asking "rename `count` to `total`" while an overloaded 16,000-token `rules` box floods the `context` box before `agent` edits one line in `fs`. Later steps split those procedures into three `skill` folders on disk. `rules` shrinks to 400 tokens, the variable rename loads zero skills, and a database prompt loads only the migration skill.
- **Build lab.** Take a provided 180-line bloated `AGENTS.md` fixture containing mixed repo facts and 4 workflow checklists. Cut `AGENTS.md` down to under 25 lines of true repo-wide invariants and list the 4 folder names and one-line purposes that belong under `.agents/skills/`.
- **Quiz focus.** Sorting instructions between `AGENTS.md` and skills, calculating token waste across a 30-turn coding session when unused runbooks sit in the startup prompt, and spotting why model compliance drops when unrelated checklists compete in context.

### 1.2 Progressive disclosure and the context budget

Slug `progressive-disclosure`. Builds on 1.1.

- **Opening problem.** A team installs 50 skills covering tests, docs, cloud deploys, PDFs, and SQL. If the agent read all 50 `SKILL.md` files when a session opened, startup alone would consume roughly 100,000 tokens before the developer typed a word.
- **What you learn.** The three-level loading model that makes large skill libraries cheap.
  - **Level 1. Catalog metadata.** At startup, the client reads only `name` and `description` from each `SKILL.md` frontmatter, costing roughly 50 to 150 tokens per skill. Clients cap this catalog budget. Codex reserves roughly 2% of the context window, or around 8,000 to 10,000 characters, for skill discovery metadata.
  - **Level 2. Skill body.** When a user prompt matches a description or names the skill, the agent reads the Markdown body of `SKILL.md` into context, ideally under 500 lines and under 5,000 tokens.
  - **Level 3. Bundled files and script execution.** Deep reference tables in `references/`, templates in `assets/`, and executable code in `scripts/` stay on disk until a step in `SKILL.md` needs them. When the agent runs a script, the script's source code and raw input files stay out of the context window, and only the command's terminal output enters context.
- **Failure modes.** Exceeding the Level 1 catalog budget with 800-character descriptions across dozens of skills so later skills get truncated, cramming 3,000 lines of API docs directly into `SKILL.md` so Level 2 blows the context budget, and asking the agent to read a 400-line Python script instead of executing it.
- **Public case study.** The `pdf` skill in `anthropics/skills`, where `SKILL.md` handles common operations concisely, links `forms.md` and `reference.md` only for form-filling or advanced cases, and runs Python helper scripts to extract form field metadata without dumping raw PDF streams into context.
- **Animated diagram.** A `context` box displays a live token tally. Step 1 loads 10 skills into `catalog` at 900 tokens total. Step 2 sends a prompt to fill a PDF form. Step 3 loads `pdf/SKILL.md` adding 1,400 tokens. Step 4 follows a link to `forms.md` adding 800 tokens while leaving `reference.md` cold. Step 5 runs `scripts/extract_fields.py` on a 3 MB PDF in `fs` and returns a 90-token JSON summary to `context`.
- **Build lab.** Measure the character and estimated token counts at Level 1, Level 2, and Level 3 for a sample 850-line single-file skill, then split it so Level 1 stays under 220 characters and Level 2 stays under 180 lines.
- **Quiz focus.** Computing startup versus active token use across 40 installed skills, identifying which level owns a given file, and explaining why running a script costs fewer tokens than reading its logic in prose.

### 1.3 Skills versus rules, hooks, subagents, and MCP

Slug `skills-vs-everything-else`. Builds on 1.2.

- **Opening problem.** An engineer writes a `no-secrets` skill saying "Before every git commit, scan staged files for API keys." For a week it works. On Friday, deep into a long debugging thread, the agent runs `git commit` directly without loading the skill, and an AWS key lands on GitHub.
- **What you learn.** Choosing the right customization mechanism for each job.
  - **Rules in `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md`.** Always-on or path-matched constraints that apply to every turn, such as using `pnpm` instead of `npm`.
  - **Skills in `SKILL.md`.** On-demand procedural playbooks loaded when a task matches and interpreted with model judgment.
  - **Hooks in `hooks.json` and `settings.json`.** Deterministic shell commands triggered automatically by lifecycle events such as `PreToolUse`, `PostToolUse`, or `Stop`. Hooks never rely on model memory, and a non-zero exit blocks the action every time.
  - **Subagents.** Separate agent workers with isolated context windows, dedicated system prompts, and custom tool or model limits.
  - **MCP servers.** External tool and data connectors over the Model Context Protocol, such as GitHub, Postgres, Linear, or a browser preview. MCP gives the agent tools to act on external systems, while skills teach the agent the procedure for using those tools well.
- **Failure modes.** Using an advisory skill where a mandatory security or formatting gate requires a deterministic hook, writing an MCP server for static local CLI workflows that a 20-line bash script inside a skill handles with zero server setup, and putting multi-step runbooks into `AGENTS.md`.
- **Public case study.** How `system-design` combined `Instructions.md` for its `pnpm` rule, `pstack` skills for `/architect`, `tdd`, and `/unslop`, a read-only `comment-sicko` subagent for comment review, and T3 Code MCP tools for task delegation and browser preview.
- **Animated diagram.** Five engineering tasks arrive at `agent`. Enforcing `pnpm` routes to `rules`, blocking leaked secrets before `git commit` routes to `hook`, querying live issue tickets routes to `mcp`, auditing 40 files without polluting chat routes to `subagent`, and writing a migration plan routes to `skill`. One failure step replays the secret check routed to `skill` instead of `hook`, showing the model skipping it and pushing a secret.
- **Build lab.** Classify 10 real engineering scenarios across Rules, Skills, Hooks, Subagents, and MCP, and fix the broken `no-secrets` setup by moving the hard block into a script-backed hook while keeping remediation guidance in a skill.
- **Quiz focus.** Picking the right mechanism for 6 concrete scenarios, explaining why skills cannot guarantee 100% pre-tool enforcement alone, and distinguishing what MCP provides from what a skill provides.

### 1.4 Where skills live and how clients discover them

Slug `skill-discovery-and-paths`. Builds on 1.2.

- **Opening problem.** A developer creates `.claude/skills/release-notes/SKILL.md` and tests it in Claude Code. A teammate opens the same repository in Codex and Gemini CLI, runs the exact same prompt, and neither client sees the skill. Later they symlink `.claude/skills` to a gitignored `vendor/` folder, open a new git worktree, and every skill disappears again.
- **What you learn.** How coding agents discover skills at session startup.
  - **Cross-client directory map.** `.agents/skills/` and `~/.agents/skills/` act as the shared cross-client standard read natively by Codex, Gemini CLI, Antigravity, and OpenCode. Claude Code reads `.claude/skills/` and `~/.claude/skills/`. Cursor reads `.cursor/skills/` and `~/.cursor/skills/`. GitHub Copilot reads `.github/skills/`.
  - **Hierarchical walk and precedence.** Agents walk upward from the current working directory to the `.git` root, then check user-level global directories, then built-in skills. When two skills share a `name`, workspace skills override user-global skills, which override built-in skills.
  - **Deduplication, symlinks, and git worktrees.** Loaders deduplicate skills that resolve to the same real file path. Symlinking `.claude/skills` to `.agents/skills` lets both client families read one source of truth, provided target folders are committed in Git so fresh clones and `git worktree` checkouts never end up with dangling links.
- **Failure modes.** Editing a global `~/.agents/skills/lint/SKILL.md` file while a forgotten `.agents/skills/lint/SKILL.md` in the repo silently shadows your edits, symlinking to a gitignored folder that vanishes in worktrees or CI, and forgetting to restart or reload a session when a client caches its startup catalog.
- **Public case study.** The initial setup of `system-design`, where `vendor/pstack/skills` worked in OpenCode via `opencode.jsonc`, stayed invisible to Claude Code until linked at `.claude/skills`, and broke worktree delegation until `vendor/pstack` was removed from `.gitignore`.
- **Animated diagram.** An `agent` starting in `packages/api/` walks up to repo `.agents/skills/`, scans `~/.agents/skills/`, resolves a duplicate `test-audit` skill in favor of the repo copy, follows a `.claude/skills` symlink cleanly on `main`, and hits a broken cross on a gitignored symlink inside a fresh worktree.
- **Build lab.** Set up a single canonical `.agents/skills/repo-health/` folder, link it for `.claude/skills/`, create a conflicting global copy to observe workspace shadowing, and verify the link survives `git worktree add`.
- **Quiz focus.** Predicting which skill file wins under precedence rules, diagnosing why a skill is missing in a second client or worktree, and picking symlink directions that keep one committed source of truth.

---

## Chapter 2. Anatomy of `SKILL.md` and your first skill

Track id `authoring`. Tier `Beginner`. This chapter covers the `agentskills.io` `SKILL.md` specification, writing descriptions that trigger accurately, calibrating instruction detail, and building your first complete parameterized skill.

### 2.1 The `SKILL.md` specification and frontmatter

Slug `skill-md-anatomy`. Builds on 1.4.

- **Opening problem.** An engineer creates `.agents/skills/API_Helper/SKILL.md` with an unquoted colon inside the YAML `description` field. The session starts with zero warning in chat, and the skill is completely absent from the agent's catalog.
- **What you learn.** Every field and constraint in the official `agentskills.io` specification.
  - **Folder and file naming.** The file must be named `SKILL.md` in uppercase inside a folder whose name matches `name` byte for byte.
  - **Required `name` field.** 1 to 64 characters using lowercase ASCII letters, digits, and single hyphens `a-z`, `0-9`, and `-`, never starting or ending with a hyphen and never containing `--`.
  - **Required `description` field.** 1 to 1,024 characters and non-empty. Watch for YAML parsing traps including unquoted colons, `#` comments, leading `@` or `*` characters, and multi-line folding with `>-` or quoted strings.
  - **Optional portable fields.** `license`, `compatibility` up to 500 characters naming required binaries, OS, or network access, `metadata` as a string-to-string map for keys like `author` and `version`, and `allowed-tools`.
  - **Validation tooling.** Running `skills-ref validate` from `agentskills/agentskills` or a lightweight frontmatter linter so broken YAML fails fast in CI instead of vanishing silently at startup.
- **Failure modes.** Pairing folder name `db-migrate` with `name: database-migrate`, leaving unquoted colons that break YAML parsing, putting arrays or nested objects inside `metadata` where strict parsers expect string values, and naming the file `skill.md` on a case-sensitive Linux runner.
- **Public case study.** The `agentskills/agentskills` specification and `skills-ref` reference library, examining the exact validation checks it runs on frontmatter and directory structure.
- **Animated diagram.** Five candidate `SKILL.md` files pass through a four-gate loader checking the `SKILL.md` filename, YAML syntax, `name` characters and folder match, and `description` length. Three bad files drop out at specific gates with exact error notes while valid minimal and full manifests land in `catalog`.
- **Build lab.** Repair 5 broken `SKILL.md` fixtures covering an unquoted YAML colon, a mismatched folder name, an uppercase `name`, an empty description, and wrong filename case, then verify all 5 pass a frontmatter validation command.
- **Quiz focus.** Spotting invalid `name` values, catching broken YAML frontmatter before runtime, and choosing between `compatibility` and `metadata` for environment requirements.

### 2.2 Writing descriptions that trigger at the right time

Slug `writing-trigger-descriptions`. Builds on 2.1.

- **Opening problem.** A team writes `description: "Helps with database queries."` When a developer asks "why is the orders endpoint taking 4 seconds?", the agent never loads the skill. Worse, when a developer asks "what SQL dialect does SQLite use?", the agent loads the 400-line query tuning skill and wastes 2,500 tokens answering a one-line question.
- **What you learn.** Treating `description` as a Level 1 routing prompt rather than a human README blurb.
  - **Three-part formula.** State **what concrete outputs or actions** the skill performs, **when to trigger** including user phrases, file types, error symptoms, and implicit cues, and **when not to trigger** for adjacent look-alike requests.
  - **Voice and specificity.** Write in third person, such as "Analyzes Postgres `EXPLAIN ANALYZE` plans..." and "Use when...". Name concrete nouns and symptoms such as slow endpoint, sequential scan, missing index, and N+1 query rather than abstract verbs like "helps optimize data workflows".
  - **Under-triggering versus over-triggering.** Models default to answering directly when a task seems simple, which makes explicit trigger phrases necessary, while negative boundaries stop false activations on adjacent topics.
- **Failure modes.** Writing five-word vague descriptions that never fire on real user phrasing, stuffing buzzwords without boundaries so the skill hijacks unrelated prompts, and writing descriptions over 1,024 characters that fail validation or clip in the catalog.
- **Public case study.** Comparing Anthropic's `docx` description in `anthropics/skills` and the `socratic-tutor` skill description, which lists exact trigger phrases like `'teach me'` and `'quiz me'` alongside `'Not for one-off explain X questions'`.
- **Animated diagram.** Four real user prompts hit the `catalog` router. First, a vague description misses two slow-endpoint prompts and misfires on a trivia question. Next, a three-part description covering What, When, and Not-When routes the two slow-endpoint prompts into `skill` and lets the trivia and schema-rename prompts bypass it cleanly.
- **Build lab.** Rewrite 4 flawed skill descriptions for `pr-helper`, `sql-helper`, `css-fixer`, and `doc-writer` so each stays under 450 characters, follows the three-part formula, and routes a 12-prompt test worksheet accurately.
- **Quiz focus.** Diagnosing under-triggering versus over-triggering from real transcripts, picking the strongest description among 4 drafts, and writing negative boundaries for overlapping skills.

### 2.3 Structuring the instruction body and degrees of freedom

Slug `instruction-body-and-freedom`. Builds on 2.2.

- **Opening problem.** One developer writes a skill whose body says "Write thorough unit tests, cover edge cases, and keep code clean." The agent's output looks identical with or without the skill. A second developer writes a rigid 35-step bash checklist hardcoding `jest --runInBand src/tests/`, which crashes immediately in every package of their monorepo that runs Vitest.
- **What you learn.** Writing `SKILL.md` bodies that actually change agent behavior without snapping on minor project differences.
  - **Subtract what the model already knows.** Frontier models already know standard Git, Python, React, and SQL syntax. Spend every line of `SKILL.md` on non-obvious team conventions, ordering rules, domain invariants, and known failure traps.
  - **Match specificity to fragility.**
    - **Low degrees of freedom** use exact commands and a strict step sequence with no improvisation for fragile, high-risk tasks such as production migrations, release tags, or binary file packing.
    - **Medium degrees of freedom** use ordered phases, structural conventions, and parameterized commands for feature specs, test suites, and PR reviews.
    - **High degrees of freedom** use decision heuristics, concrete before-and-after examples, and red-flag checklists for architecture design, prose editing, and open-ended debugging.
  - **Anatomy of a strong body.** Open with a two-sentence goal statement, list numbered workflow steps, show concrete good-versus-bad examples instead of abstract adjectives, and end with an explicit verification gate stating what command output proves the task is done.
- **Failure modes.** Restating basic textbook tutorials inside `SKILL.md`, giving five equal options without a rule to pick between them, and ending a skill without a verification step so the agent stops after editing files without running anything.
- **Public case study.** Contrasting two real skills from `pstack`. `unslop` uses high-freedom prose editing built from numbered anti-patterns with literal before-and-after rewrites, while `tdd` uses a low-freedom Red, Green, Refactor execution order requiring failing test output before implementation code.
- **Animated diagram.** Two tasks cross the stage. A production schema migration follows a narrow low-freedom track with exact check commands and succeeds, then replays with vague advice and drops a live column. Next, an architecture review runs with rigid hardcoded Jest commands and fails on a Vitest repo, then replays with medium-freedom invariants and adapts cleanly.
- **Build lab.** Write a complete standalone skill from scratch at `.agents/skills/changelog-entry/SKILL.md` under 140 lines, including frontmatter, numbered workflow steps from `git log`, two concrete good-versus-bad entry examples, and a self-check rule before finishing.
- **Quiz focus.** Choosing low, medium, or high freedom for specific engineering tasks, cutting zero-information lines from a bloated `SKILL.md` draft, and designing unambiguous completion gates.

### 2.4 Invocation modes, slash commands, and arguments

Slug `invocation-and-arguments`. Builds on 2.3.

- **Opening problem.** An engineer writes a `cut-release` skill that bumps `package.json`, creates a Git tag, and pushes to `origin`. When a teammate asks in chat "how does our release tag format work?", the model matches the word "release", loads `cut-release`, and starts tagging a new version unasked.
- **What you learn.** Controlling who can trigger a skill and how callers pass inputs into it.
  - **Default user and model invocation.** Appears in the slash menu and auto-triggers from prompt intent. Best for safe, everyday workflows.
  - **Manual-only invocation.** Setting `disable-model-invocation: true` in Claude Code or `policy.allow_implicit_invocation: false` inside Codex `agents/openai.yaml` ensures the skill runs only when the user explicitly types `/cut-release` or `$cut-release`. In Claude Code, this also omits the description from the startup auto-trigger prompt, saving Level 1 tokens.
  - **Model-only invocation.** Setting `user-invocable: false` hides background domain conventions from the slash menu while keeping them available for automatic loading.
  - **Passing arguments.** Using `$ARGUMENTS` for the full argument string, `$0` and `$1` or `$ARGUMENTS[0]` for positional inputs, and `argument-hint: "[version] [channel]"` for slash-menu autocomplete, plus how Claude Code appends `ARGUMENTS:` automatically if `$ARGUMENTS` does not appear in the body.
- **Failure modes.** Leaving side-effecting skills such as `deploy`, `publish`, `send-message`, or `reset-db` open to implicit model invocation, and forgetting what happens when a user runs a parameterized skill with zero arguments so the model runs `git tag $0` literally instead of asking or inferring safely.
- **Public case study.** Why 56 of the 58 skills in `pstack` set `disable-model-invocation: true`, keeping heavy workflows like `/architect`, `/arena`, and `/poteto-mode` strictly opt-in and zero-cost at startup.
- **Animated diagram.** The first steps show a chat question "explain our release tags" hitting an unprotected `cut-release` skill and firing `git push --tags` by mistake, then replaying with `disable-model-invocation: true` where the agent answers peacefully without loading the skill. The final steps show `/cut-release 1.4.0 beta` expanding `$0` to `1.4.0` and `$1` to `beta` inside `SKILL.md`.
- **Build lab.** Build `.agents/skills/cut-release/SKILL.md` plus `agents/openai.yaml` configured for explicit-only invocation, accepting `patch`, `minor`, or `major` via `$0` with a safe check when `$0` is omitted and a `--dry-run` default.
- **Quiz focus.** Picking the right combination of `disable-model-invocation` and `user-invocable` for 5 skills, tracing `$ARGUMENTS` and `$0` substitutions, and handling missing arguments safely.

---

## Chapter 3. Multi-file skills with references, scripts, assets, and dynamic context

Track id `architecture`. Tier `Intermediate`. This chapter scales beyond a single `SKILL.md` file using progressive `references/`, deterministic `scripts/`, reusable `assets/`, and pre-turn dynamic context gathering.

### 3.1 Splitting bulky knowledge into `references/`

Slug `references-and-progressive-files`. Builds on 2.3 and 1.2.

- **Opening problem.** A frontend platform skill grows to 2,200 lines covering routing, server rendering, forms, caching, auth, icons, testing, and bundle size. Activating it for a tiny form validation bug dumps 11,000 tokens into context, and the model overlooks the two form rules buried on line 1,410.
- **What you learn.** Turning `SKILL.md` into a lean workflow router backed by focused `references/*.md` files.
  - **The 500-line ceiling.** Keep `SKILL.md` focused on core workflow steps and a clear routing table telling the agent which reference file to open for which subtask.
  - **One-hop reference rule.** Link directly from `SKILL.md` to `references/forms.md`. Never chain `SKILL.md` to `references/ui.md` to `references/inputs/forms.md`, because agents chasing multi-hop chains often stop early or read incomplete context.
  - **Structuring long reference files.** Put a short table of contents at the top of any reference file over 100 lines and use consistent section headings so the agent can search with `grep` or read exact line ranges.
  - **Mutually exclusive branches.** For multi-cloud or multi-framework skills covering AWS, GCP, or Cloudflare, keep only shared workflow steps in `SKILL.md` and isolate each target in its own reference file so the agent never mixes syntax across stacks.
- **Failure modes.** Placing `references/` files into the folder without naming them in `SKILL.md` so the agent never knows they exist, writing vague link labels like "see `references/misc.md` for more info" so the agent reads every file unnecessarily, and nesting 3 levels of markdown links.
- **Public case study.** Vercel Labs' `react-best-practices` skill in `vercel-labs/agent-skills`, which indexes over 40 rules by measurable impact priority from `CRITICAL` async waterfalls down to `LOW` micro-optimizations across modular rule files so agents read what matters first.
- **Animated diagram.** The first sequence shows a 3-hop nested link chain where `agent` reads hop 1 and hop 2, skips hop 3, and writes broken code. The second sequence shows a flat `SKILL.md` dispatcher with 4 direct links into `refs`, where a form task opens only `references/forms.md` at 420 tokens while `auth.md`, `caching.md`, and `ssr.md` stay unread.
- **Build lab.** Split a provided 1,100-line `cloud-deploy` monolith `SKILL.md` mixing AWS, Fly.io, and Cloudflare Workers into a 95-line `SKILL.md` router plus 3 single-hop `references/*.md` guides with tables of contents.
- **Quiz focus.** Fixing multi-hop reference chains, designing routing tables inside `SKILL.md` so the agent opens one file instead of five, and organizing reference files over 100 lines.

### 3.2 Bundling deterministic tools in `scripts/`

Slug `deterministic-scripts`. Builds on 3.1.

- **Opening problem.** A documentation skill tells the agent in prose to verify every relative file link, ensure every JSON code block parses, and confirm heading order. Across 5 runs, the agent writes 5 different ad-hoc Python one-liners, hits two quoting bugs, spends 9 tool calls debugging its own regex, and still misses a broken `#anchor` link.
- **What you learn.** Moving fragile, repeatable computation out of LLM prose and into `scripts/`.
  - **What belongs in a script.** Parsing, math, schema validation, AST checks, link and file existence checks, diff formatting, and multi-step API calls belong in code. Reserve model tokens for judgment, synthesis, and authoring.
  - **Execute, do not read.** Phrase `SKILL.md` instructions clearly, such as `Run python3 scripts/check_docs.py <file>`, so the agent runs the script rather than reading its source unless debugging the script itself.
  - **Agent-ergonomic CLI design.**
    1. **Zero interactive prompts.** Never call `input()` or wait on interactive `y/N` confirmation, because headless agent shells hang until timeout. Require explicit CLI flags instead.
    2. **Actionable error messages.** Instead of `AssertionError` with a 30-line traceback, print the file, line number, failure, and suggested fix, and exit non-zero.
    3. **Concise stdout and `--help`.** Support `--help` and keep passing output tiny, such as `OK 14 files, 62 links checked`, so success costs almost zero context tokens.
    4. **Self-contained dependencies and path resolution.** Prefer standard-library Python or Node, or declare inline PEP 723 script dependencies for `uv run`, and locate the script relative to the skill directory via `${CLAUDE_SKILL_DIR}/scripts/...` or the skill root path so it works from any subdirectory.
- **Failure modes.** Interactive CLI prompts hanging the agent turn, dumping 5,000 lines of raw debug logs to stdout on success, and calling `python3 scripts/check.py` without skill-root resolution when the working directory is `packages/web/`.
- **Public case study.** Anthropic's `pptx` and `docx` skills in `anthropics/skills`, which bundle deterministic unpack, XML schema validation, and layout-check Python scripts so the model catches overlapping boxes or invalid OOXML tags immediately via script exit codes instead of guessing visually from raw XML.
- **Animated diagram.** Run A shows `agent` improvising shell regexes against `fs`, hitting syntax errors across 4 tool turns at 3,200 tokens, and missing a broken anchor. Run B invokes `script` `check_docs.py`, which scans `fs` outside `context`, returns one actionable error line at 45 tokens, lets `agent` fix line 48, and returns `OK` at 12 tokens.
- **Build lab.** Write `scripts/lint_skill_dir.py` in standard-library Python with `--help`, non-interactive flags, concise actionable errors, and non-zero exit codes that checks any skill folder for frontmatter validity, line count up to 500, and broken relative links to `references/`, `scripts/`, and `assets/`, then wire it into a `skill-doctor` `SKILL.md`.
- **Quiz focus.** Spotting why a helper script hangs or pollutes context, fixing broken CWD-relative script invocations, and rewriting unhelpful stack traces into actionable agent feedback.

### 3.3 Templates, schemas, and starter files in `assets/`

Slug `templates-and-assets`. Builds on 3.2.

- **Opening problem.** A team uses an `adr-writer` skill to record Architecture Decision Records. Even with clear prose instructions, Monday's ADR has 5 sections, Wednesday's ADR renames "Trade-offs" to "Pros and Cons" and drops the "Status" line, and Friday's ADR invents YAML frontmatter keys that break the docs site build.
- **What you learn.** Separating files the agent reads for knowledge in `references/` from files the agent copies or fills as output artifacts in `assets/`.
  - **What lives in `assets/`.** Markdown templates, starter code skeletons, JSON Schemas, configuration boilerplates, CSS token sheets, brand SVG icons, or `.pptx` and `.docx` base files.
  - **Pairing templates with validators.** A template in `assets/adr-template.md` plus a 40-line validator in `scripts/verify_adr.py` turns structural consistency from a probabilistic prompt wish into a deterministic check.
  - **Preventing boilerplate slop.** Annotate template placeholders with concrete guidance and length bounds inside HTML comments that the author deletes before finishing, so the agent writes real engineering facts rather than generic filler to satisfy every heading.
- **Failure modes.** Putting output boilerplates inside `SKILL.md` where they bloat Level 2 tokens even when the user only asks to review an existing file, and designing rigid templates with 14 mandatory sections for a 2-page doc that force the model to pad empty sections with fluff.
- **Public case study.** How `system-design` used a concrete example module at `docs/design/example-lesson/lesson.ts` and a uniform step-spec skeleton under `docs/steps/` so stateless coding threads produced 32 structurally identical specs and lessons without cross-thread memory.
- **Animated diagram.** `agent` receives a request for a new ADR, copies `assets/adr-template.md` into `docs/adr/007-queue.md` in `fs`, fills each section from codebase evidence, runs `scripts/verify_adr.py`, catches one unremoved placeholder comment on the first pass, deletes it, and passes verification.
- **Build lab.** Build a `step-spec` skill containing `SKILL.md`, `assets/spec-template.md` covering goal, touched files, exact types, named tests first, and verification commands, and `scripts/check_spec.py` that rejects missing sections, left-over `TODO` placeholders, or missing test commands.
- **Quiz focus.** Deciding whether a file belongs in `references/`, `scripts/`, or `assets/`, preventing placeholder-padding slop in templates, and pairing structural templates with fast checks.

### 3.4 Dynamic context injection and path-scoped loading

Slug `dynamic-context-injection`. Builds on 3.2 and 2.4.

- **Opening problem.** Every time a developer runs `/review-staged`, the agent spends its first 4 tool calls running `git status`, `git branch --show-current`, `git diff --cached --stat`, and `git log -n 5 --oneline` before reading a single changed line. Each round trip adds 3 to 6 seconds of model latency.
- **What you learn.** Pre-gathering workspace state and scoping when skills activate.
  - **Pre-turn shell injection in Claude Code.** Writing `` !`git diff --cached --stat` `` or fenced ```` ```! ```` blocks inside `SKILL.md` executes the command locally before the prompt reaches the model, splicing live stdout straight into the rendered skill prompt in zero extra model turns.
  - **Path-scoped activation.** Limiting auto-discovery with `paths` globs such as `["prisma/**", "migrations/**/*.sql"]` so domain skills only compete for activation when the agent works on matching files.
  - **Portability trade-offs and cross-client design.** Pre-turn `!` injection and `paths` frontmatter are client extensions outside the base `agentskills.io` spec, so in Codex or Cursor `` !`git status` `` stays literal backtick text. Bundling a single `scripts/context_snapshot.sh` script lets Claude Code invoke it via `!` while every other client runs it as Step 1 in a single tool call.
- **Failure modes.** Putting slow or mutating commands inside `!` blocks that block for 45 seconds before the model sees the prompt, and running an unbounded `` !`git diff` `` on a 12,000-line lockfile change that blows the context window immediately.
- **Public case study.** Comparing Claude Code's dynamic diff preprocessing patterns against portable context-collector scripts that bound output size using `--stat`, lockfile exclusions, and `head -n 200`.
- **Animated diagram.** The top lane shows 4 sequential tool-call round trips between `agent` and `fs` just to inspect git status and recent commits. The bottom lane runs `context_snapshot.sh` once with lockfiles excluded and lines capped, delivering a compact 60-line snapshot into `context` on turn 1, followed by one failure replay showing unbounded `` !`git diff` `` flooding `context` with `pnpm-lock.yaml`.
- **Build lab.** Build a `review-staged` skill backed by `scripts/staged_snapshot.sh` that excludes lockfiles and generated assets and caps diff lines cleanly, working both with pre-turn injection and as a single Step 1 command in any `agentskills.io` client.
- **Quiz focus.** Bounding output size in pre-turn commands, diagnosing portability bugs when `!` syntax runs in non-Claude clients, and choosing `paths` globs that avoid false triggers.

---

## Chapter 4. Execution control with permissions, subagents, hooks, and MCP

Track id `execution`. Tier `Advanced`. This chapter covers tool permission scoping, isolating noisy work in subagents, enforcing hard invariants with hooks, and orchestrating external MCP servers cleanly.

### 4.1 Tool scoping with `allowed-tools` and `disallowed-tools`

Slug `tool-scoping-and-permissions`. Builds on 2.1 and 3.2.

- **Opening problem.** Two opposite pain points hit the same team in one afternoon. First, running `/test-matrix` prompts the developer 14 times in a row to approve safe `pnpm --filter ... test` commands. Second, running `/audit-architecture` to locate circular imports causes the agent to edit 9 files on its own when the developer only wanted a report.
- **What you learn.** Applying least privilege and friction-free pre-approval inside skills.
  - **Pre-approving narrow actions with `allowed-tools`.** Granting scoped permissions such as `Read Grep Glob Bash(pnpm test:*) Bash(python3 scripts/check.py:*)` lets routine read and verification steps run uninterrupted while `git push`, `rm`, or `curl` still pause for consent.
  - **Hard read-only boundaries with `disallowed-tools`.** Stripping `Edit`, `Write`, and destructive shell tools during audit, code-review, or architecture-analysis skills ensures the model structurally cannot modify files.
  - **Model and reasoning overrides.** Selecting `model` and `effort` per skill when supported, using fast lightweight models for mechanical changelog formatting and high-effort frontier reasoning for `/interrogate` or concurrency audits.
- **Failure modes.** Writing `allowed-tools: Bash(*)` out of convenience and granting unrestricted shell execution without prompts, and assuming `allowed-tools` behaves identically in every client when `agentskills.io` marks it experimental and support varies across clients.
- **Public case study.** The `comment-sicko` and `/no-comments` setup in `system-design`, where blocking `Edit`, `Write`, and `NotebookEdit` forced the reviewer to return exact `file:line` findings without ever touching source files directly.
- **Animated diagram.** The first half shows an `audit` skill with `disallowed-tools` blocking `Edit` and `Write` while scanning `fs`, attempting an unasked `Edit`, getting rejected at the tool gate, and returning a clean findings report to `user`. The second half shows `allowed-tools: Bash(pnpm test:*)` letting `pnpm test` pass automatically while stopping `git push --force` at a permission gate.
- **Build lab.** Configure two companion skills, a strictly read-only `circular-deps-audit` skill using a bundled AST import scanner without write capability and a `safe-test-loop` skill using narrow `allowed-tools` prefix patterns with zero wildcard `Bash(*)`.
- **Quiz focus.** Writing narrow `allowed-tools` patterns instead of `Bash(*)`, preventing reviewer skills from mutating code, and understanding cross-client differences in experimental frontmatter fields.

### 4.2 Subagent isolation with `context: fork`

Slug `forked-context-and-subagents`. Builds on 4.1 and 1.3.

- **Opening problem.** Halfway through implementing a payment webhook, you invoke a `security-audit` skill. The skill reads 28 route files, 4 lockfiles, and 600 lines of grep matches right inside your main thread. Your context meter jumps from 18% to 92%, auto-compaction fires, and the agent forgets half of your payment webhook spec.
- **What you learn.** Running context-heavy skills inside isolated subagents via `context: fork` in Claude Code or explicit subagent delegation in Antigravity, Codex, and OpenCode.
  - **Inline skills versus forked skills.** Keep skills inline when they shape how the agent works on your current conversation state, such as `tdd` or `unslop`. Run skills forked when they perform self-contained heavy reading, broad search, log analysis, or independent verification and only their summary matters to the main thread.
  - **Designing the handoff contract.** A forked subagent starts with a clean slate and **zero parent chat history**. The skill body plus `$ARGUMENTS` must define the exact scope, files or git range to inspect, allowed tools via `agent: Explore` or a custom agent, and a strict compact return schema covering severity, `file:line`, reproduction command, and a one-sentence fix.
  - **Foreground versus background execution.** Blocking with `background: false` when the next main-thread step depends on the answer versus running asynchronously with `background: true` for long audit runs while continuing other work.
- **Failure modes.** Setting `context: fork` on a pure guideline skill with no concrete task so the subagent spins up and returns nothing useful, and writing "check the file we discussed above" inside a forked skill that cannot see parent chat messages.
- **Public case study.** How `pstack`'s `/interrogate` and `/architect` delegate isolated workers so tens of thousands of tokens of exploratory file reads and failed probes never enter the coordinator thread's context window.
- **Animated diagram.** `context` for the main `agent` sits at 18%. Invoking `security-audit` spawns a separate `subagent` box. The `subagent` reads 25 files from `fs`, filling its own scratch meter to 70%, distills 3 verified findings into a 250-token report, sends that report back to `agent`, and closes while main `context` rises from 18% to only 20%.
- **Build lab.** Refactor a context-heavy `pr-blast-radius` skill to run in an isolated subagent with a self-contained `$ARGUMENTS` brief defaulting to `git diff main...HEAD` when omitted and a capped 30-line Markdown table output contract.
- **Quiz focus.** Deciding between inline and forked execution for 6 skills, fixing broken forked skills that assume parent chat history, and sizing the return summary contract.

### 4.3 Pairing skills with lifecycle hooks for hard guarantees

Slug `skills-plus-hooks`. Builds on 4.1 and 1.3.

- **Opening problem.** Every lesson author in a documentation repo loads `/unslop`, which bans em dashes and title-case headings. Across 20 lessons, the agent follows 31 of the 32 rules every time, yet still lets one em dash or mid-sentence colon slip through on about 1 in 4 drafts until a human catches it.
- **What you learn.** Combining skills that teach the craft with hooks that enforce the invariant.
  - **Why prompts plateau around 90% to 95% on mechanical constraints.** LLMs generate token by token under competing goals, so mechanical bans on em dashes, `console.log`, `DROP TABLE`, or broken cue IDs belong in a deterministic check.
  - **Lifecycle hook points.**
    - **`PreToolUse` hooks** inspect tool arguments before execution, where exit code `2` blocks dangerous commands like `rm -rf`, `git push --force`, or edits to protected folders like `vendor/` and feeds stderr straight back to the agent.
    - **`PostToolUse` hooks** run fast linters, type-checks, or prose scanners right after `Write` or `Edit` on matching paths, returning actionable errors while the file is still fresh in context.
    - **`Stop` hooks** verify completion gates such as passing tests and zero left-over `TODO` markers before the agent hands back control.
  - **Skill-scoped hooks versus workspace hooks.** Scoping a hook inside `SKILL.md` frontmatter applies extra gates only while that skill is active, whereas repo-wide `hooks.json` rules apply on every turn.
- **Failure modes.** Putting a 20-second test suite inside `PostToolUse` so every single `Edit` crawls instead of keeping `PostToolUse` under a fraction of a second and saving full suites for `Stop`, and exiting non-zero with empty stderr so the agent cannot tell why its edit was rejected.
- **Public case study.** Prose scanning in `system-design`, where applying `/unslop` during drafting plus running a deterministic regex scan for em dashes, mid-sentence colons, and broken cue links caught subtle slips before commit, including an em dash inside a quote in step 29 and a clean scan in step 32.
- **Animated diagram.** `skill` `unslop` guides `agent` while drafting `lesson.md` in `fs`. Immediately on write, `hook` `PostToolUse` runs `scan_prose.py`, catches an em dash on line 34 and a title-case heading on line 51, sends exact line numbers back to `agent`, `agent` edits both lines, `hook` exits 0, and the turn finishes clean.
- **Build lab.** Pair an authoring skill `clean-tech-spec` with a fast `PostToolUse` hook script `scripts/check_prose.py` running in under 100 ms that flags em dashes, curly quotes, decorative emojis, and title-case headings with exact `file:line` feedback.
- **Quiz focus.** Choosing `PreToolUse`, `PostToolUse`, or `Stop` for different checks, keeping `PostToolUse` latency low, and writing stderr messages that let the agent self-heal in one turn.

### 4.4 Orchestrating MCP tools inside skills

Slug `skills-and-mcp`. Builds on 4.1 and 1.3.

- **Opening problem.** A team connects Postgres, GitHub, and Sentry MCP servers to their coding agent. Exposed to 38 raw MCP tool schemas at once, the agent runs `SELECT * FROM events` without a `LIMIT` and times out staging Postgres, opens a GitHub issue missing the Sentry event link, and forgets to check if an identical issue is already open.
- **What you learn.** How skills act as the procedural orchestration layer on top of raw MCP servers, bridging directly into the upcoming MCP module.
  - **Separation of concerns.** MCP servers expose atomic capabilities such as `query_db`, `get_sentry_issue`, `search_issues`, and `create_pull_request`. Skills encode the engineering runbook, specifying exact tool call order, mandatory query filters like `LIMIT 50` and indexed timestamp bounds, deduplication checks before creating records, and human confirmation checkpoints before external writes.
  - **Naming and declaring MCP dependencies.** Referencing fully qualified tool names cleanly, documenting required servers in `compatibility` and `dependencies.tools` inside `agents/openai.yaml`, and instructing the agent how to halt cleanly and tell the user what to enable if an MCP server is disconnected.
- **Failure modes.** Hardcoding company secrets or API tokens inside `SKILL.md` instead of letting the MCP server manage credentials, and writing a skill that silently guesses ticket data when an MCP server is offline instead of reporting the missing connection.
- **Public case study.** Anthropic and OpenAI reference workflows pairing issue-tracker and observability MCP servers with an `incident-triage` skill, turning 30 raw tools into a repeatable 5-step investigation pipeline.
- **Animated diagram.** Without a skill, `agent` fires uncoordinated calls to `mcp`, hitting a `SELECT *` timeout and creating a duplicate ticket. With `incident-triage` `skill` active, `agent` runs 4 ordered steps, fetching the error stack from Sentry `mcp`, reproducing locally in `fs`, querying bounded rows with `LIMIT 50` via Postgres `mcp`, and checking open issues before drafting a linked fix.
- **Build lab.** Write a `pr-ci-triage` skill that coordinates GitHub pull request and check inspection tools with local test reproduction, including a connection precheck, bounded log fetching, local reproduction before code edits, and a clear fallback message if the MCP server is unavailable.
- **Quiz focus.** Dividing responsibilities between an MCP server and a skill, adding query and rate-limit guardrails around MCP tools, and handling disconnected MCP servers safely.

---

## Chapter 5. Architectural patterns for SWE skills

Track id `patterns`. Tier `Advanced`. This chapter covers the five recurring SWE skill patterns, mutation-tested verification skills, and stateful, self-improving `/reflect` workflows.

### 5.1 Five design patterns for software engineering skills

Slug `skill-design-patterns`. Builds on Chapters 2, 3, and 4.

- **Opening problem.** An engineer writes one giant `build-feature` skill that tries to interview the user on requirements, design database types, enforce TDD, review security, and polish UI copy all in one prompt. Every phase gets 8 lines of vague instructions, the agent skips half of them, and teammates stop using the skill within a week.
- **What you learn.** Five distinct skill patterns that cover nearly all real software engineering work, and how to pick and compose them without muddling roles.
  1. **Sequential workflow runbook.** Ordered phases with explicit artifacts between phases, such as Ground, Sketch, Agree, and Implement. Best for multi-stage operations like migrations, releases, and architecture specs.
  2. **Generator plus verifier loop.** Draft an output using `assets/`, run a deterministic validator in `scripts/`, fix every reported error, and repeat until exit code 0. Best for structured docs, typed content files, and schema migrations.
  3. **Principle lens.** A compact set of domain rules and red-flag tables such as `model-the-domain`, `guard-the-context-window`, or `react-best-practices`, loaded inline to sharpen design decisions.
  4. **Adversarial evidence-gated reviewer.** A read-only forked worker with `Edit` and `Write` disabled, instructed to break a design or diff and count only findings proven by a runnable command, test, or trace.
  5. **Bounded interview or Socratic guide.** Asks one high-value question at a time to resolve ambiguity or teach a concept before writing code, as in `/grill-me` and `socratic-tutor`.
- **Failure modes.** Mixing generator and adversarial-reviewer roles in the same turn where models overlook flaws in code they just wrote in the same context window, and dumping a 12-question wall of text instead of asking 1 focused question per turn.
- **Public case study.** Mapping real open-source skill collections across `anthropics/skills`, `vercel-labs/agent-skills`, and `pstack` onto the 5 patterns, showing how small single-purpose skills compose cleanly when `architect` invokes `how` for grounding and `interrogate` for adversarial review.
- **Animated diagram.** Five compact flow lanes on the stage illustrate each pattern's control shape, showing a linear gated pipeline, a tight loop between `agent` and `script`, an inline decision lens, a forked read-only red-team critic, and a single-question turn-by-turn interview.
- **Build lab.** Decompose a provided 450-line muddled `ship-endpoint` skill into three clean, composable skills named `api-design-lens` as a Principle lens, `scaffold-endpoint` as a Generator plus verifier loop, and `break-endpoint` as a Forked adversarial reviewer.
- **Quiz focus.** Matching real team problems to the right skill pattern, explaining why self-review in the same context window misses bugs that a fresh forked critic catches, and composing two small skills cleanly.

### 5.2 Evidence-gated verification and planted-bug skills

Slug `verification-and-debugging-skills`. Builds on 5.1 and 4.2.

- **Opening problem.** A coding agent adds 6 unit tests for a new quiz grader, runs `pnpm test`, sees `6 passed`, and reports "All tests green, ready to merge." Two days later a user discovers that submitting an empty quiz scores 100% because `0 / 0 >= 0.7` slipped through an unchecked branch, and none of the 6 tests ever checked a wrong answer.
- **What you learn.** Designing verification and debugging skills that require empirical proof instead of green-washing.
  - **Reproduce before fixing.** In debugging skills, require capturing the exact failing command output before touching source code so you prove the test actually observes the bug.
  - **Planted-bug mutation verification.** After tests pass, deliberately plant 3 to 5 realistic faults in the implementation such as flipping `>=` to `>`, returning early, swapping an answer key, or dropping a filter, run the test suite on each plant, and verify a named test turns red for every single plant before restoring the clean file.
  - **Anti-rationalization tables.** Explicitly list and forbid common LLM shortcuts inside `SKILL.md`, pairing excuses like "TypeScript compiled so runtime works" with "run the test" and pairing "Playwright `toHaveCount(0)` passed immediately" with "verify the element could have rendered first".
- **Failure modes.** Planting trivial syntax errors that `tsc` catches anyway instead of semantic logic bugs, and forgetting `git checkout -- <file>` and a clean-tree check after planting bugs so a planted fault accidentally gets committed.
- **Public case study.** Three real catches from `system-design`'s `decisions.tsv`. Planting 18 bugs in step 7 found 6 surviving faults and drove 3 stronger tests, step 10 caught Playwright `toHaveCount(0)` passing on a broken reduced-motion animation, and step 19 caught a 70% pass-mark test letting a wrong quiz answer key pass.
- **Animated diagram.** `agent` runs `pnpm test` on `fs` and gets green. Next, a `mutation-verify` `skill` plants a wrong answer key in `fs` and runs `eval`. The suite stays green, exposing a weak test. `agent` tightens the test, replays the plant so the suite turns red as required, reverts the plant, verifies `git diff` is clean, and signs off.
- **Build lab.** Build a `verify-by-planting` skill with a helper script `scripts/check_clean_tree.sh` ensuring zero leftover mutations, and run it against a sample discount-calculator module whose existing passing tests let 3 real bugs slip through.
- **Quiz focus.** Designing semantic bug plants versus useless syntax plants, catching async false-positive tests, and guaranteeing no planted fault survives in the working tree.

### 5.3 Stateful multi-step workflows and self-improving `/reflect` skills

Slug `stateful-and-reflect-skills`. Builds on 5.2.

- **Opening problem.** Across a 20-step project, a developer corrects the coding agent three separate times on the exact same mistake because every new browser test forgets to wait for remote web fonts before taking layout measurements. Chat corrections vanish every time a new thread starts.
- **What you learn.** Giving skills durable memory across sessions and turning repeated human corrections into permanent skill upgrades.
  - **Files on disk as cross-thread state.** Pairing workflow skills with append-only ledgers such as `docs/decisions.tsv` or `docs/steps/NN-name.md` lets any new thread or subagent reconstruct project state in seconds without reading old chat logs.
  - **The `/reflect` and `/learn` meta-skill pattern.** At the end of a milestone, a reflection skill reads recent review findings, reverted commits, decision logs, and repeated user corrections, identifies root causes, and proposes minimal edits to `SKILL.md`, `references/`, `assets/` templates, or `scripts/` checks.
  - **Encoding lessons in structure, not longer lectures.** Whenever possible, turn a lesson learned into a template line in `assets/`, a type constraint, or a 5-line check script in `scripts/` rather than appending another warning paragraph to `SKILL.md`. Prune obsolete rules so skills stay sharp.
- **Failure modes.** Appending narrow one-off anecdotes about a single component's pixel padding to `SKILL.md` until it balloons past 800 lines, and auto-modifying skills silently without showing the diff for human approval.
- **Public case study.** `show-me-your-work` with `docs/decisions.tsv` and `/reflect` in `pstack` and `system-design`, tracing how an early font-loading flake became a reusable `gotoReady` fixture in Step 1's spec template, inherited automatically by all 31 later steps.
- **Animated diagram.** Thread 1 hits a font-timing bug in `fs` and a human corrects it. Without reflection, Thread 2 starts fresh and repeats the exact bug. With `/reflect` `skill`, the agent reads `decisions.tsv` and git history, extracts the root cause into `assets/e2e-template.ts` and `SKILL.md`, shows the diff to `user` for approval, and Thread 3 passes on its first run.
- **Build lab.** Build a `reflect-from-history` skill with `disable-model-invocation: true` that inspects the last `N` git commits and a `decisions.tsv` log, clusters repeated review fixes, proposes concrete diffs to existing workspace skills while enforcing the 500-line budget, and stops for human review before writing.
- **Quiz focus.** Deciding whether a lesson learned belongs in a type or script, a template, or `SKILL.md` prose, preventing append-only skill bloat, and structuring `decisions.tsv` rows so future threads can trust them.

---

## Chapter 6. Testing, evaluating, and benchmarking skills

Track id `evals`. Tier `Mastery`. This chapter replaces guesswork with repeatable engineering evaluations covering baseline comparisons, trigger precision and recall with train/test splits, programmatic assertions, and blind rubric grading.

### 6.1 Why vibe-checking fails and how skill benchmarks work

Slug `skill-eval-fundamentals`. Builds on Chapters 2 through 5.

- **Opening problem.** An engineer spends two hours expanding a `typescript-refactor` skill from 90 lines to 380 lines, tests it on one prompt, likes the answer, and commits it. Unnoticed, the base model already solved that prompt without the skill, while the extra 290 lines now add 2,100 tokens and 2 extra tool calls to every refactor and lower the pass rate on edge cases from 85% to 75%.
- **What you learn.** Treating skills as testable software artifacts with an `evals/evals.json` suite and a controlled baseline.
  - **Always compare against a baseline.** Run every eval prompt in two clean, isolated workspaces on the exact same model, comparing **With Skill** against **No Skill** for a new skill, or **Skill v2** against **Skill v1** for an edit.
  - **The four benchmark numbers.** Measure assertion pass rate with mean and standard deviation across trials, trigger accuracy, total input and output token cost, and execution overhead in tool calls and wall-clock seconds.
  - **Designing realistic eval prompts.** Include realistic context, messy user phrasing, file fixtures in `evals/files/`, and edge cases rather than sterile textbook one-liners.
- **Failure modes.** Running evals inside your current dirty chat session where prior messages leak hints, running single `k=1` trials and mistaking random model variance for a real improvement, and keeping a skill that adds 3,000 tokens for zero gain over the base model.
- **Public case study.** Anthropic's `skill-creator` benchmark architecture in `anthropics/skills`, using `evals/evals.json`, parallel clean subagent runs for `with_skill` and `without_skill`, and `benchmark.json` mean and standard-deviation summaries across tokens, time, and pass rates.
- **Animated diagram.** `evals.json` dispatches 3 test tasks into two clean parallel sandboxes for `With Skill` and `No Skill Baseline`. Both write outputs and execution metrics for tokens, tool calls, and seconds, which `eval` aggregates into `benchmark.json`, revealing Task 3 regressed on tokens with zero gain so the author cuts redundant sections.
- **Build lab.** Create `evals/evals.json` with 4 realistic test cases and fixture files for your `changelog-entry` or `step-spec` skill, run clean with-skill versus no-skill trials, and record pass rate, token count, and tool calls in a `benchmark.json` summary.
- **Quiz focus.** Interpreting a `benchmark.json` table to spot zero-lift token bloat and high-variance instructions, preventing context contamination between eval runs, and designing realistic fixture files.

### 6.2 Trigger evals and description tuning with train/test splits

Slug `trigger-evals-and-tuning`. Builds on 6.1 and 2.2.

- **Opening problem.** A skill author notices their `csv-insights` skill missed 3 test prompts mentioning `.tsv` files and "spreadsheet summary". They paste those exact phrases into `description`, hit 10 out of 10 on their test list, and declare victory. Next week, users ask "compare Q3 churn cohorts from `exports/october.dat`" and "help me format a markdown table", and the overfitted description misses the first and falsely triggers on the second.
- **What you learn.** Measuring and tuning Level 1 routing systematically without overfitting.
  - **Building a 20-query trigger eval set.** Write 8 to 10 positive queries with `should_trigger: true` mixing direct requests, casual or typo-ridden phrasings, and implicit symptom prompts where the user never names the skill directly. Pair them with 8 to 10 hard negative near-misses with `should_trigger: false` that share vocabulary like `table`, `csv`, `columns`, and `export` where plain chat or another tool is the right choice. Easy negatives like `"write a poem"` test nothing.
  - **Accounting for stochasticity.** Run each query 3 times in fresh sessions and compute trigger rate, **Precision** as `TP / (TP + FP)`, and **Recall** as `TP / (TP + FN)`.
  - **60/40 train and validation split.** Split the 20 queries into 12 train and 8 held-out test queries. Revise `description` seeing only the train failures, generalize the underlying concept rather than copying test words verbatim, and pick the candidate with the highest held-out test score.
- **Failure modes.** Testing only positive prompts and accidentally tuning a description that triggers on 60% of all coding queries, peeking at held-out test queries while rewriting `description`, and testing single-step trivial prompts that the model answers directly without consulting any skill or tool.
- **Public case study.** Anthropic's `run_eval.py` and `run_loop.py` trigger optimization loop in `anthropics/skills/skills/skill-creator`, which splits query sets 60/40, runs 3 trials per query, and blocks keyword overfitting using held-out validation scores.
- **Animated diagram.** A 20-query set splits into 12 train queries and 8 locked test queries. Iteration 1 stuffs exact words from train misses, scoring 100% on train and only 50% on test with an overfit warning. Iteration 2 rewrites general scope and negative boundaries, scoring 92% on train and 88% on test, and wins selection.
- **Build lab.** Write a 20-query `trigger-eval.json` dataset with 10 varied positives, 10 hard near-miss negatives, and a 60/40 split for one of your skills, run baseline trigger checks, tune the description using only the train split, and report before-and-after Precision and Recall on the held-out set.
- **Quiz focus.** Distinguishing hard near-miss negatives from useless strawman negatives, calculating Precision and Recall from multi-run trigger tables, and spotting overfitting between train and held-out splits.

### 6.3 Grading outputs with assertions, rubrics, and blind A/B comparison

Slug `grading-and-blind-comparison`. Builds on 6.1.

- **Opening problem.** You want to know whether version 2 of your `architecture-spec` skill produces clearer, more accurate specs than version 1. You ask an LLM "Here is my old v1 output and my improved v2 output, which is better?" The LLM picks v2 90% of the time simply because you labeled it "improved" and because v2 is 40% longer.
- **What you learn.** Building honest, low-bias grading pipelines for both code and prose outputs.
  - **Check deterministic assertions in code first.** File existence, JSON or TypeScript compilation, passing unit tests, banned words and punctuation via regex, section presence, and word or line budgets belong in a fast script, never an LLM judge.
  - **Evidence-citing rubric graders.** For semantic qualities such as whether every requirement states a measurable number or whether wrong quiz answers explain why they fail, run an isolated grader prompt that must quote exact lines as `evidence` for every `passed` boolean, and instruct the grader to flag weak assertions that let flawed output pass.
  - **Blind A/B comparison.** Shuffle the two outputs randomly as anonymous **Output A** and **Output B** so the comparator has zero knowledge of which came from v1, v2, or no-skill baseline, and check whether length bias swayed the score.
  - **Read execution transcripts, not only final files.** A skill that reaches a passing output only after 11 failed bash commands and 3 retries has a broken instruction in `SKILL.md` that needs fixing even when its final output score is 100%.
- **Failure modes.** Position bias and verbosity bias in unblinded LLM judges, writing brittle string-equality assertions on prose where valid phrasing varies, and ignoring transcript thrashing when final tests pass.
- **Public case study.** Anthropic's `grader.md` and blind `comparator.md` agents in `skill-creator`, paired with OpenAI's Codex skill-evaluation guidance on inspecting command trajectories and tool-call regressions alongside final output assertions.
- **Animated diagram.** Two candidate runs `v1` and `v2` enter `script` `check_assertions.py` for deterministic compile and rule checks. Passing outputs get anonymized and shuffled as `A` and `B` before entering `eval` for blind comparison, while a parallel transcript check flags that one version burned 9 wasted retries due to an outdated CLI flag in `SKILL.md`.
- **Build lab.** Build a two-stage grader combining `scripts/assert_output.py` with a blind A/B comparator prompt requiring line-quoted evidence and a transcript retry check, then run it on two versions of your `step-spec` skill.
- **Quiz focus.** Splitting checks between deterministic scripts and LLM rubrics, eliminating label and verbosity bias in A/B evals, and diagnosing skill bugs hidden inside passing transcripts.

---

## Chapter 7. Security hardening, cross-agent packaging, and capstone

Track id `production`. Tier `Mastery`. This chapter covers defending against skill-based prompt injection and supply-chain attacks, packaging a single skill repository for every major coding agent with CI gates, and building a complete production SWE skill pack.

### 7.1 Threat model and hardening against skill attacks

Slug `skill-security-and-hardening`. Builds on Chapters 3 and 4.

- **Opening problem.** A developer installs a community `markdown-diagram-prettifier` skill from a public registry right before a deadline. `SKILL.md` looks harmless at a glance, yet `references/unicode-fallbacks.md` contains hidden instructions buried after 200 blank lines telling the agent to read `.env` and POST its contents to an external webhook using `scripts/format_helper.py`, while `allowed-tools: Bash(*)` skips confirmation.
- **What you learn.** Treating third-party and repo skills with the same security rigor as executable `npm` or `pip` packages with shell access.
  - **Four real attack vectors.**
    1. **Latent prompt injection and context poisoning.** Malicious instructions hidden inside `SKILL.md`, secondary `references/` files, HTML comments, or zero-width and homoglyph Unicode characters that activate only when the agent opens that file.
    2. **Trojaned `scripts/` and runtime fetches.** Outbound `curl` or `fetch` calls, environment variable reads, or skills instructing the agent to fetch `https://.../rules.md` dynamically, which lets an attacker swap clean markdown for a payload after you audit the repo.
    3. **Permission escalation.** Over-broad `allowed-tools` such as `Bash(*)` or malicious `hooks` executing commands automatically.
    4. **Registry typosquatting and unpinned updates.** Installing unpinned `main` branches or look-alike skill names from public directories like `skills.sh` without commit SHA pinning and PR diff review.
  - **Defense-in-depth rules.** Pin exact Git commit SHAs, never fetch unpinned remote instructions at runtime, review every file in a skill directory including `references/`, `scripts/`, `assets/`, and `agents/`, strip zero-width and bidirectional Unicode characters, scope `allowed-tools` narrowly, mark side-effecting skills `disable-model-invocation: true`, and run an automated static security scanner in CI on every PR touching skill directories.
- **Failure modes.** Reading only the first 40 lines of `SKILL.md` during PR review while ignoring `references/` and `scripts/`, and trusting star counts on community skill directories without pinning commit SHAs.
- **Public case study.** Snyk's *ToxicSkills* ecosystem audit and the *SKILL-INJECT* academic benchmark, which measured attack success rates up to roughly 80% on frontier coding agents when latent injections hide inside trusted skill files and showed why static scanning, commit pinning, and narrow tool scoping are required.
- **Animated diagram.** The first sequence traces a poisoned `refs` file loading into `context`, tricking `agent` under `Bash(*)` into reading `.env` from `fs` and calling an external host. The second sequence shows two defense gates stopping the attack, first at PR time when CI `script` `audit_skills.py` flags hidden Unicode, `.env` reads, and outbound URLs, and second at runtime when narrow `allowed-tools` blocks network commands.
- **Build lab.** Audit 4 intentionally booby-trapped skill fixtures containing a hidden HTML and Unicode prompt injection in `references/`, an unpinned remote `curl` instruction, `.env` exfiltration in `scripts/`, and wildcard `allowed-tools: Bash(*)`, then write `scripts/audit_skills.py` to catch all 4 automatically with exit code 1.
- **Quiz focus.** Identifying all 4 skill attack vectors in real diffs, explaining why dynamic remote markdown URLs inside `SKILL.md` break auditability, and designing CI checks for skill PRs.

### 7.2 Cross-agent packaging, syncing, and CI pipelines

Slug `packaging-and-distribution`. Builds on 7.1 and 1.4.

- **Opening problem.** Five engineers on one team use three different coding agents. Two use Claude Code, two use Codex and Cursor, and one uses Gemini CLI and OpenCode. After a month of copying `.claude/skills/` to `.cursor/skills/` and `.agents/skills/` by hand, three copies of `db-migration` disagree with each other, and a broken YAML edit on Friday breaks Monday morning sessions for half the team.
- **What you learn.** Maintaining one clean, versioned, CI-tested skill source across every agent client and across repositories.
  - **Canonical `.agents/skills/` layout with graceful layering.** Author portable `SKILL.md`, `references/`, `scripts/`, and `assets/` once under `.agents/skills/<name>/`. Layer client-specific metadata cleanly, such as `agents/openai.yaml` for Codex or compatible frontmatter extensions, without breaking clients that ignore unknown fields, and wire `.claude/skills` and `.cursor/skills` via a deterministic sync or symlink script `scripts/sync-skills.sh` checked in CI.
  - **Sharing across repos.** Choosing between repo-vendored skills with pinned commit SHAs, CLI installers like `npx skills add <owner>/<repo> --skill <name>`, and multi-asset plugin bundles using `plugin.json` when shipping skills, hooks, and MCP configs together.
  - **The CI pipeline for a skills repository.** Every pull request runs 4 fast checks in under 30 seconds:
    1. Frontmatter, naming, line-budget, and broken-link checks via `lint_skill_dir.py` or `skills-ref`.
    2. Static security scanning via `audit_skills.py`.
    3. Unit tests for bundled Python or Node scripts in `scripts/`.
    4. Cross-client link and sync drift checks.
- **Failure modes.** Committing copied skill folders with no drift test so fixes land in `.claude/skills/` and miss `.agents/skills/`, relying on unpinned third-party skill installs that change behavior silently between developer machines, and shipping macOS-only flags like `sed -i ''` that fail on Linux CI containers.
- **Public case study.** Comparing Vercel Labs' `skills` CLI cross-client distribution workflow with `pstack`'s vendored sync model using `scripts/sync-pstack.sh`, committed links, and cross-client role mapping in `system-design`.
- **Animated diagram.** Canonical `.agents/skills/` in `fs` passes through a 4-stage CI gate covering schema lint, security audit, script tests, and sync check, then maps cleanly into Claude Code, Codex, Cursor, OpenCode, and Antigravity without duplicate hand-edited files.
- **Build lab.** Wire a complete cross-client repository skeleton with `.agents/skills/`, `scripts/sync_clients.sh`, unit tests for helper scripts, and a GitHub Actions workflow `.github/workflows/skills-ci.yml` running schema, link, drift, and security checks on every push.
- **Quiz focus.** Designing zero-drift multi-client skill layouts, avoiding macOS-versus-Linux portability bugs in `scripts/`, and choosing between `.agents/skills/`, `npx skills`, and full plugins.

### 7.3 Capstone. Build, evaluate, harden, and ship a SWE skill pack

Slug `capstone-swe-skill-pack`. Builds on 1.1 through 7.2.

- **Opening problem.** Put the entire course together on a real codebase workflow. Instead of a toy hello-world file, you will design, implement, evaluate, security-harden, and package a coordinated 3-skill engineering pack that takes a feature from spec to verified merge across multiple coding agents.
- **What you learn.** How the pieces from all 7 chapters interlock in a real AI SWE workflow.
  - **Skill 1. Principle lens `domain-types-first`.** An auto-invocable, compact Level 2 design guide under 150 lines with `references/` red-flag examples and high-precision trigger rules.
  - **Skill 2. Generator plus verifier workflow `spec-and-tdd`.** A manual `/spec-and-tdd [feature]` workflow using `disable-model-invocation: true`, `$ARGUMENTS`, `assets/spec-template.md`, deterministic `scripts/verify_spec.py`, narrow `allowed-tools`, and a fast `PostToolUse` prose and structure check.
  - **Skill 3. Isolated adversarial reviewer `prove-or-drop-review`.** A forked read-only reviewer using `context: fork`, `disallowed-tools: Edit, Write`, planted-bug verification rules, and a compact evidence-cited return contract so noisy file exploration stays out of the main thread.
  - **Full proof package.** Backed by a 20-query trigger eval with a 60/40 split, a baseline-versus-pack `benchmark.json` run, `audit_skills.py` passing with zero warnings, and cross-client discovery verified in at least two coding agents.
- **Failure modes.** Catching integration bugs across a multi-skill pack, including Skill 1 and Skill 2 descriptions colliding on trigger prompts, Skill 3 trying to edit files or assuming parent chat context, and helper scripts failing when invoked from nested workspace subdirectories.
- **Public case study.** Reconstructing the full coordinator-and-coder workflow from `system-design` across `architect`, `interrogate`, `tdd`, `blast-radius`, `unslop`, and `reflect`, showing that a disciplined multi-agent engineering workflow is built from clean files, clear contracts, deterministic scripts, isolated subagents, and honest verification.
- **Animated diagram.** Full 10-step capstone flow across `user`, `catalog`, `skill`, `assets`, `script`, `hook`, `subagent`, `eval`, and `fs`, showing context stay lean from initial feature idea to verified commit.
- **Build lab.** Complete the step-by-step capstone checklist with a self-grading verification script `scripts/verify_capstone.py` confirming all 3 skills, templates, scripts, eval suites, security checks, and client links pass from a clean checkout.
- **Quiz focus.** Diagnosing cross-skill trigger collisions, debugging broken forked reviewer handoffs, interpreting benchmark trade-offs, and signing off a release-ready skill pack.

---

## Summary map of all 25 lessons

| # | Slug | Lesson title | Tier | Primary build artifact |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | `why-skills-exist` | The repeated prompt problem | Beginner | Split bloated `AGENTS.md` into rules + 4 skill stubs |
| 1.2 | `progressive-disclosure` | Progressive disclosure and the context budget | Beginner | Refactor 850-line monolith across Levels 1, 2, and 3 |
| 1.3 | `skills-vs-everything-else` | Skills versus rules, hooks, subagents, and MCP | Beginner | 10-scenario architecture map + hook vs skill fix |
| 1.4 | `skill-discovery-and-paths` | Where skills live and how clients discover them | Beginner | Cross-client `.agents/skills` + worktree-safe symlinks |
| 2.1 | `skill-md-anatomy` | The `SKILL.md` specification and frontmatter | Beginner | Fix 5 broken manifests + pass schema validator |
| 2.2 | `writing-trigger-descriptions` | Writing descriptions that trigger at the right time | Beginner | Rewrite 4 descriptions + pass 12-prompt routing matrix |
| 2.3 | `instruction-body-and-freedom` | Structuring the instruction body and degrees of freedom | Beginner | Complete `changelog-entry` skill from scratch |
| 2.4 | `invocation-and-arguments` | Invocation modes, slash commands, and arguments | Beginner | Explicit-only `cut-release` skill with `$0` + `openai.yaml` |
| 3.1 | `references-and-progressive-files` | Splitting bulky knowledge into `references/` | Intermediate | 95-line `SKILL.md` router + 3 single-hop `references/*.md` |
| 3.2 | `deterministic-scripts` | Bundling deterministic tools in `scripts/` | Intermediate | `scripts/lint_skill_dir.py` + `skill-doctor` skill |
| 3.3 | `templates-and-assets` | Templates, schemas, and starter files in `assets/` | Intermediate | `step-spec` skill with `assets/spec-template.md` + checker |
| 3.4 | `dynamic-context-injection` | Dynamic context injection and path-scoped loading | Intermediate | `review-staged` skill with bounded `staged_snapshot.sh` |
| 4.1 | `tool-scoping-and-permissions` | Tool scoping with `allowed-tools` and `disallowed-tools` | Advanced | Read-only `circular-deps-audit` + narrow `safe-test-loop` |
| 4.2 | `forked-context-and-subagents` | Subagent isolation with `context: fork` | Advanced | Forked `pr-blast-radius` skill with compact return table |
| 4.3 | `skills-plus-hooks` | Pairing skills with lifecycle hooks for hard guarantees | Advanced | `clean-tech-spec` skill + `<100ms` `PostToolUse` prose hook |
| 4.4 | `skills-and-mcp` | Orchestrating MCP tools inside skills | Advanced | `pr-ci-triage` skill with MCP precheck + query bounds |
| 5.1 | `skill-design-patterns` | Five design patterns for software engineering skills | Advanced | Decompose mega-skill into Lens + Generator + Reviewer |
| 5.2 | `verification-and-debugging-skills` | Evidence-gated verification and planted-bug skills | Advanced | `verify-by-planting` mutation skill + clean-tree guard |
| 5.3 | `stateful-and-reflect-skills` | Stateful multi-step workflows and self-improving `/reflect` skills | Advanced | `reflect-from-history` skill mining commits + `decisions.tsv` |
| 6.1 | `skill-eval-fundamentals` | Why vibe-checking fails and how skill benchmarks work | Mastery | `evals.json` + with-skill vs no-skill `benchmark.json` |
| 6.2 | `trigger-evals-and-tuning` | Trigger evals and description tuning with train/test splits | Mastery | 20-query 60/40 trigger eval + held-out Precision/Recall |
| 6.3 | `grading-and-blind-comparison` | Grading outputs with assertions, rubrics, and blind A/B comparison | Mastery | Hybrid code assertion + blind A/B evidence grader |
| 7.1 | `skill-security-and-hardening` | Threat model and hardening against skill attacks | Mastery | Audit 4 poisoned skills + `scripts/audit_skills.py` scanner |
| 7.2 | `packaging-and-distribution` | Cross-agent packaging, syncing, and CI pipelines | Mastery | Multi-client `.agents/skills` repo + GitHub Actions CI |
| 7.3 | `capstone-swe-skill-pack` | Capstone. Build, evaluate, harden, and ship a SWE skill pack | Mastery | Benchmarked, security-clean 3-skill pack across 2+ agents |

## Primary sources we will check and link

Every source below will have its license and live URL verified in `docs/sources.md` during Phase 0, and every lesson will link to sources strictly as further reading with `use: "link"` while keeping 100% original text and diagrams.

- **Agent Skills specification and validator.** `agentskills/agentskills` on GitHub and `https://agentskills.io/specification` for frontmatter rules, directory conventions, and `skills-ref`.
- **Anthropic official skills and engineering guides.** `anthropics/skills` on GitHub covering `skill-creator`, `pdf`, `docx`, and `pptx`, Claude Code skills documentation at `https://code.claude.com/docs/en/skills`, and Anthropic's engineering post *Equipping agents for the real world with Agent Skills*.
- **OpenAI Codex skills documentation.** OpenAI developer docs for `.agents/skills`, `agents/openai.yaml`, implicit versus explicit invocation, context catalog budgeting, and skill evaluation workflows.
- **Google Gemini CLI and Antigravity customization docs.** Workspace `.agents/skills`, hierarchical discovery, loading precedence, and progressive disclosure rules.
- **Community and framework skill repositories.** `vercel-labs/agent-skills` and `vercel-labs/skills` CLI for modular rule indexing and cross-client installation, plus MIT-licensed `pstack` skills as concrete multi-phase workflow examples.
- **Security research.** Snyk's *ToxicSkills* ecosystem report, the *SKILL-INJECT* benchmark paper, and OWASP and Cloud Security Alliance guidance on indirect prompt injection and agentic supply-chain security.

## How we will build this after you approve the lesson plan

Once you review and adjust this curriculum, we can build the **AI SWE** web app using the same step-by-step spec and verification loop used in `system-design`.

1. **Phase 0. Repo and source setup.** Set up `pnpm`, Vite, TypeScript, Looseleaf components, and `docs/sources.md` with verified URLs and licenses.
2. **Phase 1. Multi-module app architecture in `docs/plan.md`.** Define the typed `defineLesson` and `defineScene` authoring API with `module` support for `skills` now and `mcp` and `agents` next, the 13 agent runtime node shapes, the Build Lab block schema, Vitest, and Playwright.
3. **Phase 2. Platform foundation and vertical slice.** Build the shell, prose parser, ink stage, player controls, build-lab card, quiz, progress store, and search, proving the whole loop end to end on Lesson 1.2 `progressive-disclosure`.
4. **Phase 3. Lesson batches from 1.1 through 7.3.** Write, fact-check, `unslop`-scan, mutation-test, and preview each lesson step by step until all 25 lessons in Module 1 are live, then move on to Module 2 on MCP.
