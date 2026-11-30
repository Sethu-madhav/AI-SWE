import { defineLesson, defineScene, md } from "@/content/author"

const scene = defineScene({
  agent: { kind: "agent", label: "Coding agent", at: [2, 1] },
  rules: { kind: "rules", label: "AGENTS.md", at: [0, 0] },
  skill: { kind: "skill", label: "SKILL.md", at: [2, 0] },
  hook: { kind: "hook", label: "PreToolUse hook", at: [4, 0] },
  subagent: { kind: "subagent", label: "Read-only subagent", at: [0, 2] },
  mcp: { kind: "mcp", label: "MCP server", at: [2, 2] },
  fs: { kind: "fs", label: "Git repo", at: [4, 2] },
}).steps((s) => ({
  "rules-load": s.step(
    "Short repository invariants in AGENTS.md load automatically at the start of every turn.",
    s.focus("rules"),
    s.send("rules", "agent", "use pnpm only"),
    s.note("rules", "always on"),
  ),
  "skill-route": s.step(
    "When a developer asks for a repeatable workflow, the agent loads the matching SKILL.md playbook on demand.",
    s.focus("skill"),
    s.send("agent", "skill", "match workflow"),
    s.send("skill", "agent", "playbook steps", "response"),
  ),
  "subagent-route": s.step(
    "Heavy multi-file code review runs inside a read-only subagent so intermediate reads never bloat the main thread.",
    s.focus("subagent"),
    s.send("agent", "subagent", "audit files"),
    s.send("subagent", "agent", "concise report", "response"),
    s.note("subagent", "Edit disabled"),
  ),
  "mcp-route": s.step(
    "External systems like GitHub, Postgres, or Sentry connect over an MCP server while skills guide how to use those tools.",
    s.focus("mcp"),
    s.send("agent", "mcp", "query Sentry"),
    s.send("mcp", "agent", "issue JSON", "data"),
    s.note("mcp", "external hands"),
  ),
  "friday-drift": s.step(
    "At turn 45 of a Friday outage, the agent skips an advisory no-secrets skill and runs git commit with an AWS key staged.",
    s.note("skill", "skipped at turn 45"),
    s.focus("agent"),
    s.send("agent", "fs", "git commit + key", "error"),
  ),
  "secret-leak": s.step(
    "Without a deterministic gate, the commit lands in the Git repository and exposes a live credential on push.",
    s.focus("fs"),
    s.note("fs", "AWS key committed"),
    s.send("fs", "agent", "committed", "error"),
  ),
  "hook-intercept": s.step(
    "Moving the check to a PreToolUse hook intercepts git commit automatically and blocks execution with a non-zero exit.",
    s.focus("hook"),
    s.send("agent", "hook", "git commit"),
    s.note("hook", "exit 2: secret found"),
    s.send("hook", "agent", "blocked", "error"),
  ),
  "safe-commit": s.step(
    "After the engineer removes the key and runs a rotation skill, the hook exits zero and allows the clean commit.",
    s.send("agent", "hook", "clean commit"),
    s.send("hook", "fs", "exit 0 allow", "response"),
    s.note("fs", "safe commit"),
  ),
}))

export default defineLesson({
  module: "skills",
  title: "Skills versus rules, hooks, subagents, and MCP",
  summary:
    "How to choose between AGENTS.md rules, SKILL.md playbooks, deterministic hooks, isolated subagents, and MCP tool servers.",
  track: "foundations",
  order: 3,
  tier: "Beginner",
  tags: ["AGENTS.md", "CLAUDE.md", "hooks", "subagents", "MCP", "architecture", "decision matrix"],
  sources: [
    {
      use: "link",
      title: "Claude Code documentation: Extend Claude with skills",
      url: "https://code.claude.com/docs/en/skills",
    },
    {
      use: "link",
      title: "Agent Skills home and architecture overview",
      url: "https://agentskills.io/home",
    },
    {
      use: "link",
      title: "Google Gemini CLI documentation: Skills",
      url: "https://geminicli.com/docs/cli/skills/",
    },
    {
      use: "link",
      repo: "openai/codex",
      title: "OpenAI Codex CLI repository",
      url: "https://github.com/openai/codex",
    },
  ],
  scene,
  body: ({ cue }) => md`## The Friday afternoon secret leak

An engineer wants to stop coding agents from ever committing credentials. They write a clean \`no-secrets\` skill whose instructions say: "Before every \`git commit\`, scan staged files for API keys, private tokens, and AWS credentials."

For four days, the skill works beautifully. Whenever the developer asks the agent to commit a feature branch, the agent triggers \`no-secrets\`, inspects the diff, and confirms nothing sensitive is staged. On Friday afternoon, production breaks. Forty-five turns into a tense debugging session, context is crowded with stack traces, log dumps, and temporary debug patches. The engineer types, "Commit the hotfix and push." Under heavy context pressure, the model ${cue("friday-drift", "runs git commit directly without activating the advisory no-secrets skill")}, and ${cue("secret-leak", "an AWS secret key lands in the repository")} and gets pushed to GitHub.

Nothing in the skill was broken. The engineer simply chose an advisory mechanism for a job that demanded deterministic enforcement. Modern coding agents offer five distinct extensibility mechanisms, and knowing which box owns each responsibility separates a reliable setup from a fragile one.

## Five mechanisms and what each one owns

Every workflow requirement maps cleanly to one of five layers, or a deliberate combination of two layers.

### 1. Rules (\`AGENTS.md\`, \`CLAUDE.md\`, \`GEMINI.md\`)

Rules files hold short, always-on repository constraints that apply on almost every turn: "Use \`pnpm\` only, never \`npm\` or \`yarn\`" or "Run \`pnpm test\` before declaring a task complete." You pay their token cost on every turn of every session, so keep them lean and universal. Compliance is high because they sit permanently in the system or developer prompt, but they remain model-guided rather than hard-enforced.

### 2. Skills (\`SKILL.md\`)

Skills are ${cue("skill-route", "on-demand procedural playbooks loaded only when a prompt matches")} or when a developer invokes them explicitly. They excel at multi-step workflows that require engineering judgment, such as writing a migration, drafting a release changelog, running a test-driven refactor, or triaging a flaky browser test. Skills cost near-zero startup tokens and achieve roughly 90% to 95% compliance when well written, which is ideal for guidance and terrible for hard security boundaries.

### 3. Hooks (\`hooks.json\`, \`settings.json\`)

Hooks are deterministic shell commands wired to agent lifecycle events such as \`PreToolUse\`, \`PostToolUse\`, or \`Stop\`. They run outside the language model with zero model discretion. When a \`PreToolUse\` hook checks staged diffs before \`git commit\`, ${cue("hook-intercept", "a non-zero exit code blocks the tool call 100% of the time")}, even at turn 45 of a frantic outage. Once the secret is removed, ${cue("safe-commit", "the hook exits zero and allows the commit to proceed")}. Hooks also cost zero prompt tokens until they emit an error message.

> pitfall: Never rely on a skill or an \`AGENTS.md\` sentence to enforce a mandatory security gate, secret scanner, or destructive command block. Advisory prose fails right when context is longest and stress is highest. Put hard gates in a lifecycle hook.

### 4. Subagents

Subagents run in ${cue("subagent-route", "an isolated child context window with custom tool boundaries")}. A code-review subagent can disable \`Edit\` and \`Write\` tools so it is physically incapable of modifying files, read 30 files across the repository, and return a compact 250-token summary to the parent thread. Use a subagent whenever heavy multi-file exploration would pollute the main conversation or whenever you want strict tool-permission isolation.

### 5. MCP servers

Model Context Protocol (MCP) servers are external system connectors that expose authenticated tools and resources over a standard protocol, such as GitHub pull requests, Postgres queries, Sentry issues, or a live browser preview. Think of the division clearly: ${cue("mcp-route", "MCP gives the agent hands to reach external systems")}, while skills teach the engineering procedure for using those hands safely.

\`\`\`text
Mechanism    | Trigger                  | Determinism   | Token Cost          | Best Use
-------------+--------------------------+---------------+---------------------+-------------------------------------
Rules        | Always on (every turn)   | Advisory      | Paid every turn     | Short repo invariants (pnpm, tests)
Skills       | Prompt match or /slash   | Advisory ~95% | Near-zero until hit | Multi-step procedural playbooks
Hooks        | Lifecycle event          | 100% hard     | Zero until stderr   | Security gates, secret scans, lint
Subagents    | Explicit delegation      | Hard tool cap | Isolated child ctx  | Read-only audits, heavy exploration
MCP servers  | Tool call over protocol  | Typed schema  | Tool defs + outputs | External APIs (GitHub, DB, Sentry)
\`\`\`

> tradeoff: Hooks give you 100% deterministic blocking with zero prompt tokens, at the cost of handling only mechanical checks that a script can verify without judgment. Pair a hook with a skill: let the hook block the unsafe commit deterministically, and let a remediation skill guide the engineer through rotating the leaked key.

## Three classic architectural mistakes

Teams new to agent engineering tend to misroute work across these five layers in three repeatable ways.

1. **Using a skill for mandatory pre-commit security blocking.** As the Friday outage demonstrated, an advisory playbook cannot guarantee a hard invariant. A 15-line \`PreToolUse\` script gives you 100% enforcement for zero startup tokens.
2. **Building a full MCP server to wrap a 20-line local script.** Standing up a JSON-RPC server process, transport config, and tool schema just to inspect local files or run a small Python check adds heavy maintenance overhead and permanently adds tool definitions to context. If a command runs locally in the shell, put it in a skill's \`scripts/\` folder instead of an MCP server.
3. **Stuffing procedural playbooks into \`AGENTS.md\`.** Rules files are for short facts true on every turn. Putting a 200-line deployment checklist or review rubric into \`AGENTS.md\` burns startup tokens on unrelated edits and weakens attention across every rule in the file.

## Combining four layers in one real web app

The open-source \`system-design\` curriculum web app provides a concrete example of layering these mechanisms together without overlap.

- **Rules (\`Instructions.md\`).** Kept strictly to universal repository invariants: always use \`pnpm\` rather than \`npm\` or \`yarn\`, keep prose free of AI filler, and place hand-drawn diagram recipes only at module top level.
- **Skills (\`pstack\` skill pack).** Multi-step engineering procedures lived as on-demand skills: \`/architect\` for design plans, \`tdd\` for red-green-refactor loops, and \`/unslop\` for plain-prose cleanup passes. None of those playbooks burned tokens during unrelated CSS or build turns.
- **Subagent (\`comment-sicko\`).** Deep comment and code-clarity audits ran inside a dedicated read-only subagent that scanned dozens of TypeScript files in an isolated window and returned a focused punch list without polluting the coordinator's context.
- **MCP tools (T3 Code server).** External orchestration and live UI checks used MCP tools such as \`delegate_task\` for isolated worktree runs and \`preview_*\` browser automation for checking rendered pages and console errors.

Each layer did only the job it was built for: rules set universal invariants, skills taught workflows, the subagent isolated heavy reading, MCP reached external tools, and deterministic checks enforced hard pass/fail gates.

In the next lesson, you will learn where skill files live on disk, how coding agents walk directories to discover them, and how to share one committed skill folder across Claude Code, Codex, Gemini CLI, Cursor, and Git worktrees.`,
  lab: {
    title: "Move a mandatory secret check from a skill into a hook plus remediation skill",
    goal: "Replace an unreliable advisory secret-checking skill with a deterministic pre-commit shell script hook that exits non-zero on AWS keys, paired with an on-demand key rotation skill.",
    artifact: "scripts/block_secrets.sh and .agents/skills/rotate-secret/SKILL.md",
    starter: {
      label: "Starter PreToolUse secret guard script",
      lang: "bash",
      code: `#!/usr/bin/env bash
set -euo pipefail

# Inspect staged diff for AWS access key IDs (AKIA...)
if git diff --cached | grep -Eq 'AKIA[0-9A-Z]{16}'; then
  echo "BLOCKED: staged diff contains an AWS access key ID." >&2
  echo "Unstage the secret and invoke the rotate-secret skill." >&2
  exit 2
fi

exit 0`,
    },
    steps: [
      "Create scripts/block_secrets.sh using the starter guard script above and mark it executable with chmod +x scripts/block_secrets.sh.",
      "Wire scripts/block_secrets.sh into your client hook config (or test it directly against a scratch Git repo) on PreToolUse shell commands matching git commit.",
      "Create .agents/skills/rotate-secret/SKILL.md with concise frontmatter and a step-by-step remediation checklist (revoke key, scrub staged diff, generate replacement, verify git status) to run after the hook blocks a commit.",
      "Run the verification command below to confirm the script exits 2 on a fake AKIA test string and the remediation skill exists on disk.",
    ],
    check: {
      command:
        "test -x scripts/block_secrets.sh && grep -q 'AKIA' scripts/block_secrets.sh && test -f .agents/skills/rotate-secret/SKILL.md",
      expects:
        "scripts/block_secrets.sh is executable with the AWS key pattern and .agents/skills/rotate-secret/SKILL.md exists.",
    },
  },
  quiz: [
    {
      kind: "choice",
      prompt:
        "Your security team requires 100% guaranteed blocking whenever an agent tries to commit an AWS access key, even late in a 50-turn outage session. Which mechanism should enforce the block?",
      options: [
        {
          text: "A deterministic PreToolUse hook that scans staged changes and exits non-zero when a secret matches.",
          correct: true,
        },
        {
          text: "A no-secrets SKILL.md playbook reminding the agent to inspect staged files before committing.",
          why: "Skills are advisory (~90% to 95% compliance) and can be skipped under heavy context pressure.",
        },
        {
          text: "An all-caps warning sentence at the top of root AGENTS.md.",
          why: "Rules files are still advisory prompt text and do not enforce a hard 100% block at tool execution time.",
        },
        {
          text: "A read-only code-review subagent that runs only when someone types /review.",
          why: "An optional review subagent does not automatically intercept git commit tool calls.",
        },
      ],
      explain:
        "Lifecycle hooks run deterministically outside the model and block execution with a non-zero exit code 100% of the time.",
      replay: "hook-intercept",
    },
    {
      kind: "choice",
      prompt:
        "You want an agent to inspect 35 TypeScript files for subtle concurrency bugs without flooding your main conversation window or accidentally editing code. Which mechanism fits best?",
      options: [
        {
          text: "A read-only subagent with Edit and Write tools disabled that returns a short summary.",
          correct: true,
        },
        {
          text: "Putting all 35 file paths into root AGENTS.md.",
          why: "AGENTS.md loads into the main thread on every turn and does not isolate reads or disable write tools.",
        },
        {
          text: "A PostToolUse hook that prints all 35 files to stderr.",
          why: "Hooks run deterministic shell checks on lifecycle events; they do not perform isolated model-driven code analysis.",
        },
        {
          text: "An MCP server that wraps cat and grep over stdio.",
          why: "Wrapping local file reads in a custom MCP server adds protocol overhead without isolating the main context window.",
        },
      ],
      explain:
        "Subagents isolate heavy multi-file reads in a child context window and can enforce hard tool boundaries such as disabling Edit and Write.",
      replay: "subagent-route",
    },
    {
      kind: "choice",
      prompt:
        "An engineer proposes writing a custom MCP server to wrap a 20-line local Python script that checks Markdown headings for banned filler words. What is the better choice and why?",
      options: [
        {
          text: "Bundle the script inside a skill's scripts/ folder because local CLI scripts need no external server process or permanent MCP tool schema overhead.",
          correct: true,
        },
        {
          text: "Build the MCP server anyway because skills cannot run Python scripts.",
          why: "Level 3 skills routinely execute local Python or shell scripts via the agent's terminal tool.",
        },
        {
          text: "Paste the 20 lines of Python directly into AGENTS.md so the model runs them mentally.",
          why: "Models should execute deterministic checks via a subprocess rather than simulating Python code inside prompt tokens.",
        },
        {
          text: "Move the script into a second Git repository and require manual copy-paste.",
          why: "Splitting a local script out of the repo adds friction without solving how the agent runs it.",
        },
      ],
      explain:
        "Reserve MCP servers for external systems like GitHub, Postgres, or Sentry; local scripts belong inside skill scripts/ folders or hooks.",
      replay: "mcp-route",
    },
    {
      kind: "multi",
      prompt:
        "Which pairings correctly combine two mechanisms so each layer handles what it does best?",
      options: [
        {
          text: "An MCP server to query Sentry and GitHub, paired with a skill that teaches the team's incident triage procedure.",
          correct: true,
        },
        {
          text: "A PreToolUse hook that deterministically blocks commits containing secrets, paired with a remediation skill that guides key rotation.",
          correct: true,
        },
        {
          text: "A lean AGENTS.md rule stating 'use pnpm only', paired with on-demand skills for releases and database migrations.",
          correct: true,
        },
        {
          text: "A 1,200-line release playbook copied into AGENTS.md paired with a skill that repeats the same 1,200 lines.",
          why: "Duplicating a huge procedural playbook into AGENTS.md wastes startup tokens on every turn and defeats progressive disclosure.",
        },
      ],
      explain:
        "The cleanest agent setups pair complementary layers, using MCP for external hands plus skills for procedure, hooks for hard blocks plus skills for recovery, and lean rules plus on-demand skills.",
      replay: "safe-commit",
    },
    {
      kind: "choice",
      prompt:
        "Which statement accurately contrasts MCP servers with Agent Skills?",
      options: [
        {
          text: "MCP gives the agent typed tool access to external systems, while skills teach the procedural workflow for using those tools safely.",
          correct: true,
        },
        {
          text: "Skills replace MCP servers by opening direct OAuth connections to Postgres and GitHub from Markdown.",
          why: "Markdown skill files do not manage external authenticated protocol sessions; MCP servers provide external tool connections.",
        },
        {
          text: "MCP servers are purely advisory prose, whereas skills enforce 100% deterministic shell exit codes.",
          why: "You have it backwards: MCP exposes typed external tool calls, skills are advisory playbooks, and hooks provide deterministic shell exit gates.",
        },
        {
          text: "MCP servers and skills cannot be used in the same coding agent session.",
          why: "Coding agents routinely combine MCP tools with skills that instruct the agent how and when to call those tools.",
        },
      ],
      explain:
        "MCP supplies external capabilities (hands), and skills supply domain procedures (know-how) for applying those capabilities.",
      replay: "mcp-route",
    },
    {
      kind: "order",
      prompt:
        "Rank these four mechanisms from lowest to highest determinism for enforcing a specific rule during a coding session.",
      items: [
        "An on-demand SKILL.md playbook triggered by prompt similarity.",
        "A short always-on rule in root AGENTS.md visible on every turn.",
        "A read-only subagent whose Edit and Write tools are disabled by the runtime.",
        "A PreToolUse shell hook that inspects staged diffs and returns exit code 2 on match.",
      ],
      explain:
        "On-demand skills depend on both triggering and model adherence, always-on rules remove the trigger miss, runtime tool caps physically prevent edits, and PreToolUse hooks deterministically validate and block exact commands.",
      replay: "rules-load",
    },
  ],
})
