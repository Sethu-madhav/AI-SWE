import { defineLesson, defineScene, md } from "@/content/author"

const scene = defineScene({
  user: { kind: "user", label: "Developer", at: [0, 1] },
  rules: { kind: "rules", label: "AGENTS.md", at: [2, 0] },
  context: { kind: "context", label: "Context window", at: [4, 1] },
  agent: { kind: "agent", label: "Coding agent", at: [6, 1] },
  fs: { kind: "fs", label: "App files", at: [6, 2] },
  db: { kind: "skill", label: "db-migration", at: [2, 2], hidden: true },
  release: { kind: "skill", label: "cut-release", at: [4, 2], hidden: true },
}).steps((s) => ({
  paste: s.step(
    "A one-line variable rename prompt arrives while a bloated AGENTS.md sends 16,000 tokens of checklists into context.",
    s.note("rules", "15 checklists"),
    s.parallel(
      s.send("user", "context", "rename count"),
      s.send("rules", "context", "16,000 tok"),
    ),
  ),
  flood: s.step(
    "The context window fills with release, CSS, and migration checklists before the agent reads a single source line.",
    s.focus("context"),
    s.note("context", "16k tok loaded"),
    s.send("context", "agent", "crowded prompt"),
  ),
  "rename-slow": s.step(
    "The coding agent finishes a trivial one-line edit after paying for 16,000 unused startup tokens.",
    s.send("agent", "fs", "1-line edit"),
    s.send("fs", "agent", "saved", "response"),
  ),
  conflict: s.step(
    "On a hotfix turn, unrelated release-tag rules still sit in context and collide with the active task.",
    s.send("user", "context", "draft hotfix"),
    s.send("context", "agent", "mixed rules", "error"),
    s.note("agent", "rule conflict"),
  ),
  split: s.step(
    "The team trims AGENTS.md to 400 tokens of repo invariants and moves task checklists into skill folders on disk.",
    s.show("db", "release"),
    s.focus("rules"),
    s.note("rules", "400 tok only"),
  ),
  "clean-rename": s.step(
    "Now the variable rename loads only the 400-token AGENTS.md file while both skills stay untouched on disk.",
    s.parallel(
      s.send("user", "context", "rename count"),
      s.send("rules", "context", "400 tok"),
    ),
    s.send("context", "agent", "lean prompt"),
    s.send("agent", "fs", "1-line edit"),
  ),
  "load-db": s.step(
    "When a developer asks to add a billing column, only db-migration loads on demand while cut-release stays cold.",
    s.send("user", "context", "add column"),
    s.focus("db"),
    s.note("release", "stays cold"),
    s.send("db", "context", "1,200 tok"),
  ),
  "apply-db": s.step(
    "The agent receives lean repo facts plus one focused migration workflow and verifies the change cleanly.",
    s.send("context", "agent", "1,600 tok"),
    s.send("agent", "fs", "migration + test"),
    s.send("fs", "agent", "tests pass", "response"),
  ),
}))

export default defineLesson({
  module: "skills",
  title: "The repeated prompt problem",
  summary: "Why stuffing workflows into AGENTS.md bloats every turn, and how on-demand SKILL.md folders keep context lean.",
  track: "foundations",
  order: 1,
  tier: "Beginner",
  tags: ["agents-md", "skills", "context-window", "token-budget"],
  sources: [
    {
      use: "link",
      repo: "agentskills/agentskills",
      title: "Agent Skills open specification repository",
      url: "https://github.com/agentskills/agentskills",
    },
    {
      use: "link",
      title: "Agent Skills specification",
      url: "https://agentskills.io/specification",
    },
    {
      use: "link",
      title: "Anthropic: Equipping agents for the real world with Agent Skills",
      url: "https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills",
    },
    {
      use: "link",
      title: "Claude Code documentation: Extend Claude with skills",
      url: "https://code.claude.com/docs/en/skills",
    },
  ],
  scene,
  body: ({ cue }) => md`## One checklist becomes sixteen thousand tokens

Suppose you maintain a small TypeScript web app backed by Postgres. Every time a feature needs a new table or column, you paste the same 85-line database migration checklist into your coding agent chat. The checklist reminds the agent to keep migrations backward-compatible, create indexes concurrently, write a rollback query, and run the integration suite against a local container.

After pasting that checklist ten times in a month, you move it into \`AGENTS.md\` at the root of the repository. That works on day one. Two weeks later, a teammate adds a 110-line release checklist. Someone else adds guidelines for CSS design tokens, translation keys, incident postmortems, OpenAPI exports, and browser smoke tests. Within a quarter, \`AGENTS.md\` holds 15 separate workflows and weighs in at 16,000 tokens.

Now ask the agent to rename a local variable \`count\` to \`total\` inside one helper function. Before the model sees your one-line request, the client injects all 16,000 tokens of \`AGENTS.md\` into the working prompt, ${cue("flood", "flooding the context window with unrelated procedures")}. Every simple turn gets slower, costs more, and forces the model to sift through thousands of lines of noise just to ${cue("rename-slow", "make a one-line edit")}. Worse, rules buried in the middle of a giant startup file get ignored when you actually need them.

## Separate always-true facts from task procedures

The fix starts with splitting instructions into two categories based on how often they apply.

- **Always-true repository facts** belong in \`AGENTS.md\`. Examples include the package manager rule to run \`pnpm\` instead of \`npm\`, the top-level directory layout, and the test command every change must pass. A disciplined \`AGENTS.md\` usually stays under 50 lines and roughly 400 tokens.
- **Task-specific procedures** belong in Agent Skills. A database migration runbook, a release tagging checklist, a translation sync routine, and an incident report template only matter during turns that perform those exact jobs.

> tradeoff: Keeping a rule in \`AGENTS.md\` guarantees the model sees it on turn one, at the cost of paying its token budget on every turn in every session. Moving a procedure into a skill drops its startup cost to almost zero, at the cost of requiring a clear trigger description or explicit slash invocation to load it when needed.

When you ${cue("split", "separate lean repo invariants from on-demand skill folders")}, the agent no longer drags 15 unrelated checklists into every conversation. A small refactor pays only for the short \`AGENTS.md\` file and ${cue("clean-rename", "loads zero skills")}.

## Counting the token bill across thirty turns

Concrete arithmetic shows why startup bloat hurts real sessions faster than engineers expect. Coding sessions rarely finish in a single turn. An ordinary feature branch takes 20 to 40 turns of reading files, running tests, fixing type errors, and updating docs.

Compare two setups across a 30-turn coding session where only 4 turns involve a database migration.

1. **Monolithic \`AGENTS.md\` at 16,000 tokens.** The client sends 16,000 startup tokens on all 30 turns. That burns 480,000 input tokens before counting a single source file, diff, or test log. Even with prompt caching reducing dollar cost on unchanged prefixes, those 16,000 tokens still consume active context capacity and dilute attention on every generation step.
2. **Split setup with a 400-token \`AGENTS.md\` and on-demand skills.** All 30 turns include the 400-token \`AGENTS.md\`, totaling 12,000 tokens across the session. During the 4 migration turns, the agent ${cue("load-db", "loads the 1,200-token db-migration skill")} while every other skill stays cold on disk. That adds 4,800 tokens across those 4 turns, bringing the session total to 16,800 tokens instead of 480,000.

That is a 28x reduction in instruction overhead, and the agent ${cue("apply-db", "works from focused instructions")} rather than competing walls of text.

> note: Input token overhead is not only about API bills. Every unnecessary checklist occupying the context window pushes earlier code reads and test outputs closer to compaction, where the agent loses track of what it just verified.

## What an Agent Skill looks like on disk

An Agent Skill is not a proprietary cloud plugin or a database record. It is a plain folder committed inside your repository, centered on a Markdown file named \`SKILL.md\`. Each folder holds one focused workflow along with any reference docs or helper scripts that workflow needs.

\`\`\`text
my-web-app/
  AGENTS.md
  .agents/
    skills/
      db-migration/
        SKILL.md
      cut-release/
        SKILL.md
      i18n-sync/
        SKILL.md
\`\`\`

Notice two practical properties of this layout. First, the skill folders stay out of the working prompt until a task matches them, so adding a tenth or fortieth workflow does not slow down unrelated edits. Second, because every \`SKILL.md\` lives in Git alongside application code, teammates review procedure changes in pull requests, trace history with \`git blame\`, and roll back broken instructions with a normal revert.

## Two ways teams fail before adopting skills

Teams that have not adopted skills usually land in one of two traps, and both create predictable failure modes.

### Trap 1. Stuffing every runbook into \`AGENTS.md\`

When unrelated runbooks share one always-on file, rules bleed across tasks. A release workflow might instruct the agent to bump \`package.json\`, update \`CHANGELOG.md\`, and create an annotated Git tag whenever preparing a shippable build. Later, a developer asks for a quick hotfix draft on a feature branch. Because those release rules sit in context, ${cue("conflict", "conflicting instructions collide with the active request")}, causing the agent to bump versions or tag commits nobody asked for.

> pitfall: Never solve a missed rule in a 500-line \`AGENTS.md\` by repeating it in all caps at the top of the file. Adding shouting increases total length and makes the next rule in the file even easier to miss. Move conditional checklists out to skills instead.

### Trap 2. Keeping workflows in private chat snippets

Other teams keep \`AGENTS.md\` short and tell engineers to store long prompts in personal Notion pages, Raycast snippets, or shell aliases. That avoids startup bloat, but it destroys team consistency. When the migration policy changes from raw SQL files to Drizzle schemas, half the team keeps pasting last quarter's snippet from their personal notes. There is no Git history, no pull request review, and no shared baseline across engineers or coding agents.

## Why general agents converged on skill folders

In October 2025, Anthropic published *Equipping agents for the real world with Agent Skills* and described a pattern that quickly spread across coding agents. Instead of training or configuring a separate specialized agent for every domain task, one general-purpose coding agent with filesystem and terminal access can specialize on the fly by reading structured folders on disk.

That same core format became the open \`agentskills.io\` specification, now stewarded under the Agentic AI Foundation alongside OpenAI and Block. Because the format relies on plain directories and Markdown files with YAML frontmatter, one committed \`.agents/skills/\` folder can teach Claude Code, Codex, Gemini CLI, Cursor, and OpenCode the exact same engineering procedures without locking your team to one client or bloating your startup prompt.

In the next lesson, you will examine the three-level progressive disclosure pipeline that lets an agent install 50 skills while spending only a tiny slice of its context budget at session startup.`,
  lab: {
    title: "Split a bloated AGENTS.md into repo rules and skill folders",
    goal: "Trim a mixed AGENTS.md file down to under 25 lines of always-true repository facts and move three repeatable checklists into separate SKILL.md folders.",
    artifact: "AGENTS.md and .agents/skills/*/SKILL.md",
    starter: {
      label: "Starter mixed AGENTS.md fixture",
      lang: "markdown",
      code: `# Project instructions

- Use pnpm for every install and script command. Never run npm or yarn.
- Run \`pnpm test\` via Vitest before finishing any code edit.
- Keep TypeScript strict with no unused locals.

## Database migration checklist
1. Add nullable columns first so existing app pods do not crash during deploy.
2. Create Postgres indexes with CONCURRENTLY.
3. Include a down migration and verify locally against Docker Postgres.

## Cut release checklist
1. Confirm main is green in CI and working tree is clean.
2. Bump package.json version and update CHANGELOG.md.
3. Tag vX.Y.Z and push tags only after explicit approval.

## Incident postmortem checklist
1. Record UTC timestamps for detection, mitigation, and full recovery.
2. Separate root cause from contributing factors.
3. Assign each follow-up action an owner and due date.`,
    },
    steps: [
      "Create a temporary scratch directory and save the starter fixture above as AGENTS.md.",
      "Edit AGENTS.md so it keeps only the three always-true repository facts plus a short pointer that task workflows live under .agents/skills/, keeping the file under 25 lines.",
      "Create three skill directories at .agents/skills/db-migration, .agents/skills/cut-release, and .agents/skills/incident-postmortem, each containing a SKILL.md file with name, description frontmatter, and the matching checklist steps.",
      "Run the verification command below to confirm AGENTS.md stays compact and all three SKILL.md files exist on disk.",
    ],
    check: {
      command: "wc -l AGENTS.md && ls -1 .agents/skills/*/SKILL.md",
      expects: "AGENTS.md reports under 25 lines and three SKILL.md paths appear.",
    },
  },
  quiz: [
    {
      kind: "multi",
      prompt: "Which items belong in a lean root AGENTS.md rather than a task-specific skill?",
      options: [
        { text: "Always use pnpm instead of npm or yarn in this repository.", correct: true },
        { text: "Run pnpm test before finishing any code edit.", correct: true },
        {
          text: "A 90-line checklist for creating concurrent Postgres migrations and rollback scripts.",
          why: "Migration procedures only apply when schema files change, so keeping them in AGENTS.md wastes tokens on every unrelated turn.",
        },
        {
          text: "Step-by-step instructions for bumping package versions, writing release notes, and pushing Git tags.",
          why: "Release checklists are occasional workflows that can cause accidental version bumps if always loaded in context.",
        },
      ],
      explain: "Root AGENTS.md should hold short, always-true repository facts that apply to almost every turn, while conditional workflows move into skills.",
      replay: "split",
    },
    {
      kind: "choice",
      prompt: "A team keeps 16,000 tokens of workflows in AGENTS.md across a 30-turn session. Only 4 turns need a 1,200-token migration workflow, while true repo invariants take 400 tokens. How many input tokens does the split skill setup use across the session compared to the bloated AGENTS.md?",
      options: [
        { text: "16,800 tokens instead of 480,000 tokens.", correct: true },
        {
          text: "16,000 tokens instead of 480,000 tokens.",
          why: "You forgot to include the 400-token AGENTS.md on all 30 turns (12,000 tokens) plus the 1,200-token skill on 4 turns (4,800 tokens).",
        },
        {
          text: "4,800 tokens instead of 16,000 tokens.",
          why: "Both numbers ignore that AGENTS.md is sent on every one of the 30 turns, not just once per session.",
        },
        {
          text: "48,000 tokens instead of 160,000 tokens.",
          why: "16,000 times 30 turns is 480,000 tokens, and 400 times 30 plus 1,200 times 4 equals 16,800 tokens.",
        },
      ],
      explain: "400 tokens across 30 turns equals 12,000 tokens, and 1,200 tokens across 4 migration turns adds 4,800 tokens for 16,800 total versus 480,000.",
      replay: "load-db",
    },
    {
      kind: "choice",
      prompt: "Why does rule compliance drop when 15 unrelated checklists sit together inside AGENTS.md?",
      options: [
        { text: "Irrelevant checklists crowd context, dilute attention, and introduce rules that conflict with the active task.", correct: true },
        {
          text: "Coding agents refuse to read any AGENTS.md file longer than 100 lines.",
          why: "Clients still load long instruction files up to their size limits, which is why the bloat silently hurts quality and token usage.",
        },
        {
          text: "Markdown headings inside AGENTS.md disable tool calls in the agent runtime.",
          why: "Markdown headings do not disable tools; the failure comes from competing instructions inside the model's context window.",
        },
        {
          text: "Git automatically ignores AGENTS.md once it exceeds 10,000 tokens.",
          why: "Git tracks plain text files regardless of token count.",
        },
      ],
      explain: "Packing unrelated workflows into every turn forces the model to arbitrate between conflicting instructions and buries the rules that actually matter.",
      replay: "conflict",
    },
    {
      kind: "choice",
      prompt: "What fails when a team avoids AGENTS.md bloat by storing shared workflows in personal chat snippet tools instead of committed skill folders?",
      options: [
        { text: "Procedures drift across teammates with no Git history, pull request review, or shared source of truth.", correct: true },
        {
          text: "The agent can no longer read pasted instructions from a chat message.",
          why: "Agents still read pasted text, so individual runs work until a teammate pastes an outdated version.",
        },
        {
          text: "Personal snippets consume more startup tokens on unrelated turns than a 16,000-token AGENTS.md.",
          why: "Manual snippets are only pasted on demand, so their failure mode is team drift and lack of version control rather than startup bloat.",
        },
        {
          text: "Personal snippets violate the agentskills.io license.",
          why: "The open specification does not restrict personal notes; the issue is operational drift across the engineering team.",
        },
      ],
      explain: "Committed .agents/skills/ folders keep workflows versioned alongside code so changes go through normal pull request review.",
    },
    {
      kind: "order",
      prompt: "Put the four stages of how teams typically arrive at Agent Skills in order.",
      items: [
        "Paste the same long checklist manually into chat whenever a task comes up.",
        "Copy that checklist and 14 others into root AGENTS.md so nobody has to paste them.",
        "Watch trivial one-line edits burn 16,000 startup tokens and suffer from conflicting rules.",
        "Trim AGENTS.md to lean repo invariants and move conditional workflows into on-demand SKILL.md folders.",
      ],
      explain: "Teams start with repeated chat pastes, over-correct into a monolithic AGENTS.md, hit context bloat and rule conflicts, and finally separate always-on facts from on-demand skills.",
      replay: "clean-rename",
    },
    {
      kind: "choice",
      prompt: "After moving all task checklists into .agents/skills/, what should remain in root AGENTS.md?",
      options: [
        { text: "Short, always-true repository invariants such as the package manager, directory layout, and verification command.", correct: true },
        {
          text: "Nothing at all, because skills completely replace AGENTS.md.",
          why: "Repo-wide invariants like using pnpm apply on every turn and belong in a short always-on AGENTS.md.",
        },
        {
          text: "Full copies of every SKILL.md body so the agent does not have to open skill folders.",
          why: "Copying skill bodies back into AGENTS.md recreates the exact 16,000-token startup bloat skills solve.",
        },
        {
          text: "Private API keys and production database passwords needed by scripts.",
          why: "Secrets must never be committed to AGENTS.md or any skill file in Git.",
        },
      ],
      explain: "A concise AGENTS.md under 50 lines pairs cleanly with skill folders by keeping universal rules always visible while task procedures load only when needed.",
      replay: "apply-db",
    },
  ],
})
