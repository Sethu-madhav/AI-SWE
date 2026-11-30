import { defineLesson, defineScene, md } from "@/content/author"

const scene = defineScene({
  fs: { kind: "fs", label: "packages/api (CWD)", at: [0, 1] },
  agent: { kind: "agent", label: "Coding agent", at: [2, 1] },
  skill: { kind: "skill", label: ".agents/skills", at: [2, 0] },
  refs: { kind: "refs", label: "~/.agents/skills", at: [4, 0] },
  catalog: { kind: "catalog", label: "Active catalog", at: [4, 1] },
  subagent: { kind: "subagent", label: "Git worktree", at: [2, 2], hidden: true },
}).steps((s) => ({
  "cwd-walk": s.step(
    "At session start, the coding agent begins in packages/api and walks ancestor directories up to the Git root.",
    s.focus("fs"),
    s.send("fs", "agent", "walk up to .git"),
    s.note("fs", "start at CWD"),
  ),
  "repo-scan": s.step(
    "At the repository root, the client discovers committed project skills inside .agents/skills/ and indexes them.",
    s.focus("skill"),
    s.send("agent", "skill", "scan repo skills"),
    s.send("skill", "catalog", "release-notes v2", "data"),
  ),
  "global-scan": s.step(
    "Next, the client scans user-global skills in ~/.agents/skills/ so personal workflows carry across repositories.",
    s.focus("refs"),
    s.send("agent", "refs", "scan home skills"),
    s.send("refs", "catalog", "personal skills", "data"),
  ),
  "shadow-override": s.step(
    "Both folders define release-notes, so the workspace copy wins and shadows the user-global version in the active catalog.",
    s.focus("catalog"),
    s.note("refs", "shadowed: v1"),
    s.note("catalog", "workspace wins"),
  ),
  "realpath-dedup": s.step(
    "A relative .claude/skills symlink points to ../.agents/skills, and the client deduplicates by resolved realpath.",
    s.focus("skill"),
    s.note("skill", ".claude -> .agents"),
    s.send("skill", "catalog", "1 realpath entry", "response"),
    s.note("catalog", "no duplicates"),
  ),
  "worktree-spawn": s.step(
    "A teammate opens a separate Git worktree for a feature branch, checking out only files committed in Git.",
    s.show("subagent"),
    s.focus("subagent"),
    s.send("agent", "subagent", "git worktree add"),
    s.note("subagent", "tracked files only"),
  ),
  "gitignore-break": s.step(
    "If .claude/skills points to a gitignored vendor folder, the symlink dangles in the new worktree and every skill vanishes.",
    s.down("subagent"),
    s.send("subagent", "catalog", "dangling symlink", "error"),
    s.note("subagent", "vendor/ missing"),
  ),
  "worktree-fixed": s.step(
    "Committing .agents/skills/ in Git with a relative symlink lets every client and every worktree load the full catalog.",
    s.up("subagent"),
    s.focus("subagent"),
    s.send("subagent", "catalog", "all skills loaded", "response"),
    s.note("catalog", "shared everywhere"),
  ),
}))

export default defineLesson({
  module: "skills",
  title: "Where skills live and how clients discover them",
  summary:
    "How coding agents scan directories from your working folder up to home, resolve name collisions, and share one skill folder across clients and worktrees.",
  track: "foundations",
  order: 4,
  tier: "Beginner",
  tags: [
    "discovery",
    ".agents/skills",
    ".claude/skills",
    ".cursor/skills",
    "precedence",
    "symlinks",
    "git worktree",
  ],
  sources: [
    {
      use: "link",
      title: "Agent Skills specification",
      url: "https://agentskills.io/specification",
    },
    {
      use: "link",
      title: "Claude Code documentation: Extend Claude with skills",
      url: "https://code.claude.com/docs/en/skills",
    },
    {
      use: "link",
      title: "OpenAI Codex documentation: Build skills",
      url: "https://learn.chatgpt.com/docs/build-skills",
    },
    {
      use: "link",
      title: "Cursor documentation: Agent Skills",
      url: "https://cursor.com/docs/skills",
    },
    {
      use: "link",
      title: "Google Gemini CLI documentation: Skills",
      url: "https://geminicli.com/docs/cli/skills/",
    },
  ],
  scene,
  body: ({ cue }) => md`## Invisible skills across teammates and worktrees

A developer writes a sharp \`release-notes\` skill at \`.claude/skills/release-notes/SKILL.md\`, runs it in Claude Code, and merges the pull request. Ten minutes later, a teammate opens the same repository in OpenAI Codex and Google Gemini CLI and asks to draft release notes. Neither client sees the skill at all.

Trying to patch the gap, the team drops a shared skill pack into a gitignored \`vendor/\` folder and symlinks \`.claude/skills\` to \`vendor/skills\`. That works on the main checkout until someone runs \`git worktree add\` for an isolated bug fix. Inside the new worktree, \`vendor/\` does not exist because Git ignored it, the symlink dangles, and now every skill disappears in Claude Code too.

Both incidents come from treating skill paths as an afterthought. Every coding agent follows a predictable filesystem scan, and a few simple layout habits let one committed folder serve every client and every worktree on your team.

## Cross-client discovery paths

Although tools converged on the \`agentskills.io\` file format, each client still checks its own default directories at startup. Modern clients increasingly share \`.agents/skills/\`, while client-specific folders remain common in existing repos.

\`\`\`text
Project folder       | User-global folder     | Clients that scan this path
---------------------+------------------------+---------------------------------------------
.agents/skills/      | ~/.agents/skills/      | OpenAI Codex, Gemini CLI, Antigravity, OpenCode
.claude/skills/      | ~/.claude/skills/      | Claude Code
.cursor/skills/      | ~/.cursor/skills/      | Cursor
.github/skills/      | (repo-scoped)          | GitHub Copilot
\`\`\`

A repository that wants cross-client portability should keep one canonical directory at \`.agents/skills/\` and link any client-specific path directly to it rather than maintaining duplicate copies of \`SKILL.md\`.

## Hierarchical directory walk and override precedence

When you launch a coding agent inside a nested monorepo package such as \`packages/api\`, the client does not look only at the repository root. Instead, discovery follows a strict walk from nearest scope to broadest scope:

1. **Current working directory up to the \`.git\` root.** The client checks \`packages/api/.agents/skills/\`, walks parent folders toward the Git root, and ${cue("repo-scan", "indexes committed repository skills in .agents/skills/")}.
2. **User-global home directory.** Next, the client ${cue("global-scan", "scans ~/.agents/skills/ for personal skills")} that you want available in every repository on your laptop.
3. **Built-in skills.** Finally, the runtime includes any bundled skills shipped with the client itself.

When two scopes define a skill with the exact same \`name\`, closer scope wins. A package-level or workspace skill ${cue("shadow-override", "overrides a user-global skill of the same name")}, and a user-global skill overrides a built-in skill. That precedence rule lets a repository pin a custom \`release-notes\` version for one codebase without breaking your personal default elsewhere.

What happens if a client scans both \`.agents/skills/\` and \`.claude/skills/\` when one is a symlink to the other? Compliant runtimes resolve the canonical filesystem path (\`realpath\`) before adding entries to the Level 1 catalog, so ${cue("realpath-dedup", "symlinked directories deduplicate cleanly instead of doubling startup token cost")}.

> tradeoff: User-global skills in \`~/.agents/skills/\` save setup time on personal side projects, at the cost of invisible teammate drift. Any procedure that affects team code reviews, migrations, or releases belongs committed inside the repository's \`.agents/skills/\` folder so every contributor gets the same rules automatically.

## Symlinks and Git worktrees without broken paths

Git worktrees are now standard practice for running parallel coding agent sessions on separate branches. Every \`git worktree add\` ${cue("worktree-spawn", "creates a clean checkout populated only with tracked Git files")}. Untracked files and gitignored directories from your primary checkout are not copied over.

If \`.claude/skills\` is a symlink pointing into a gitignored \`vendor/\` directory, ${cue("gitignore-break", "the symlink breaks inside every new worktree and every CI runner")}, silently wiping out the skill catalog.

Three rules make cross-client skill folders worktree-safe:

1. **Commit one source of truth in \`.agents/skills/\`.** Never put the target of a committed symlink inside \`.gitignore\`.
2. **Always use relative symlinks.** Run \`ln -s ../.agents/skills .claude/skills\` (from repo root, after \`mkdir -p .claude\`), never \`ln -s /Users/alex/repo/.agents/skills .claude/skills\`. An absolute path breaks on every teammate's laptop, in CI containers, and inside sibling worktrees.
3. **Verify inside a fresh worktree or clean clone.** When tracked files and relative links line up, ${cue("worktree-fixed", "every worktree and every coding agent loads the identical skill catalog")}.

Here is what that worktree-safe, cross-client repository layout looks like on disk:

\`\`\`text
my-monorepo/
  .git/
  .agents/
    skills/
      release-notes/
        SKILL.md               [committed source of truth]
      repo-health/
        SKILL.md               [committed source of truth]
  .claude/
    skills -> ../.agents/skills  [committed relative symlink]
  packages/
    api/
      .agents/
        skills/
          sql-review/
            SKILL.md           [package-scoped skill for packages/api]
\`\`\`

Because \`.agents/skills/\` is tracked in Git and \`.claude/skills\` is a relative symlink, running \`git worktree add ../fix-branch\` checks out both the target directory and the link intact. OpenAI Codex, Gemini CLI, Antigravity, OpenCode, and Claude Code all resolve the exact same \`SKILL.md\` files with zero duplication and zero manual setup steps after cloning.

## Four discovery failure modes to check first

When a skill refuses to appear in your client's slash menu or Level 1 catalog, check these four causes before rewriting the prompt:

1. **Silent workspace shadowing.** You edit \`~/.agents/skills/release-notes/SKILL.md\`, test it inside a repo, and see the old behavior because an older copy at \`.agents/skills/release-notes/SKILL.md\` in the workspace has higher precedence.
2. **Absolute symlinks.** A symlink created with \`$PWD\` or \`/Users/...\` points back to the original checkout or fails completely on Linux CI and teammate machines.
3. **Gitignored symlink targets.** The symlink itself is tracked in Git, so \`git status\` looks clean, while the target folder under \`vendor/\` or \`.local/\` is gitignored and disappears in fresh clones and worktrees.
4. **Stale session catalog.** Most coding agents scan Level 1 YAML frontmatter at session startup or reload. Editing a skill's \`name\` or \`description\` mid-session often requires starting a fresh session or running the client's reload command before the updated catalog entry takes effect.

> pitfall: Never assume a skill works in parallel agent runs just because it loads in your main checkout. If a skill relies on a symlink, verify with \`readlink\` that the target is relative and with \`git ls-files\` that the target files are tracked by Git.

## Day 1 worktree discovery in system-design

During the Day 1 setup of the \`system-design\` curriculum app, the team hit every one of these discovery edges in sequence. Initially, shared workflow skills lived inside \`vendor/pstack/skills\`, which OpenCode discovered through a custom path entry in \`opencode.jsonc\`. Because Claude Code does not read \`opencode.jsonc\`, those skills were completely invisible in Claude Code until the team added a relative symlink at \`.claude/skills\`.

That fixed the primary checkout, but the first delegated subagent launched in an isolated Git worktree immediately lost access to every skill. The root cause was a single line in \`.gitignore\` excluding \`vendor/pstack\`. Once \`vendor/pstack\` was removed from \`.gitignore\` and committed alongside the relative symlink, both the main repo and every isolated worktree loaded the full skill catalog identically across clients.

That completes Chapter 1. You now understand why skills exist, how three-level progressive disclosure protects the context budget, when to choose a skill versus rules, hooks, subagents, or MCP, and where clients discover skills on disk. In Chapter 2, you will open \`SKILL.md\` itself and design frontmatter, triggers, and instructions that activate reliably.`,
  lab: {
    title: "Wire a worktree-safe cross-client .agents/skills directory",
    goal: "Create one committed skill under .agents/skills/repo-health/SKILL.md, add a relative .claude/skills symlink pointing to ../.agents/skills, and verify it resolves cleanly.",
    artifact: ".agents/skills/repo-health/SKILL.md and .claude/skills",
    starter: {
      label: "Minimal repo-health SKILL.md",
      lang: "markdown",
      code: `---
name: repo-health
description: Run repository build, test, and lint checks and summarize any failures by file path. Use when asked to verify repo health before opening a PR.
---

# Repository health check

1. Confirm the working tree status with \`git status --short\`.
2. Run \`pnpm build\` and \`pnpm test\`.
3. Report failing file paths and exit codes concisely.`,
    },
    steps: [
      "Create .agents/skills/repo-health/SKILL.md in a scratch Git repository using the starter skill above.",
      "Create the .claude directory and link .claude/skills to ../.agents/skills using a relative symlink: mkdir -p .claude && ln -s ../.agents/skills .claude/skills.",
      "Stage and verify both .agents/skills/repo-health/SKILL.md and .claude/skills so neither path is excluded by .gitignore.",
      "Run the verification command below to confirm readlink reports a relative target (no leading slash) and the skill resolves through both .agents/skills and .claude/skills.",
    ],
    check: {
      command:
        "readlink .claude/skills && test -f .agents/skills/repo-health/SKILL.md && test -f .claude/skills/repo-health/SKILL.md",
      expects:
        "readlink prints ../.agents/skills (a relative path) and both .agents/skills/repo-health/SKILL.md and .claude/skills/repo-health/SKILL.md resolve to the same file.",
    },
  },
  quiz: [
    {
      kind: "choice",
      prompt:
        "You launch Codex inside packages/api/ of a monorepo. Both .agents/skills/release-notes/SKILL.md at the repo root and ~/.agents/skills/release-notes/SKILL.md in your home directory exist. Which copy wins?",
      options: [
        {
          text: "The workspace copy at .agents/skills/release-notes/SKILL.md wins and shadows the user-global copy.",
          correct: true,
        },
        {
          text: "The user-global copy at ~/.agents/skills/release-notes/SKILL.md wins because home overrides repositories.",
          why: "Discovery precedence favors closer project scope over user-global scope so repos can enforce team-specific workflows.",
        },
        {
          text: "Codex merges both files line by line into a single combined SKILL.md.",
          why: "Clients resolve same-name collisions by override precedence, not by merging two SKILL.md bodies together.",
        },
        {
          text: "Codex refuses to boot until one of the two files is deleted.",
          why: "Name shadowing between workspace and user-global scopes is normal supported behavior, not a fatal startup error.",
        },
      ],
      explain:
        "Closer scope overrides broader scope: package and workspace skills override user-global skills, which in turn override built-in skills.",
      replay: "shadow-override",
    },
    {
      kind: "choice",
      prompt:
        "A team symlinks .claude/skills to vendor/pstack/skills. Everything works in the main checkout, but every skill vanishes inside a new git worktree. What caused the failure?",
      options: [
        {
          text: "vendor/pstack was gitignored, so the new worktree checked out the symlink without its untracked target directory.",
          correct: true,
        },
        {
          text: "Git worktrees automatically disable all symlinks in POSIX filesystems.",
          why: "Git worktrees check out tracked symlinks normally; they break only when the target is missing or uses a machine-specific absolute path.",
        },
        {
          text: "Claude Code ignores .claude/skills whenever a repository has more than one Git branch.",
          why: "Claude Code scans .claude/skills in any branch or worktree as long as the directory and SKILL.md files actually resolve on disk.",
        },
        {
          text: "SKILL.md files must be stored inside .git/hooks/ to work in worktrees.",
          why: "Skills live in tracked folders like .agents/skills/, never inside .git/hooks/.",
        },
      ],
      explain:
        "Git worktrees materialize only tracked files from the commit; a tracked symlink pointing into a gitignored folder becomes a dangling symlink.",
      replay: "gitignore-break",
    },
    {
      kind: "choice",
      prompt:
        "Which command creates a portable, worktree-safe symlink from .claude/skills to a committed .agents/skills directory at the repository root?",
      options: [
        { text: "mkdir -p .claude && ln -s ../.agents/skills .claude/skills", correct: true },
        {
          text: "mkdir -p .claude && ln -s /Users/alex/src/app/.agents/skills .claude/skills",
          why: "An absolute path breaks on every teammate's laptop, in CI containers, and inside sibling Git worktrees.",
        },
        {
          text: "mkdir -p .claude && ln -s ~/.agents/skills .claude/skills",
          why: "Pointing into each developer's personal home directory breaks repo self-containment and fails in CI.",
        },
        {
          text: "mkdir -p .claude && cp -r .agents/skills .claude/skills && echo .agents/skills >> .gitignore",
          why: "Duplicating the directory causes drift and gitignoring .agents/skills hides skills from Codex, Gemini CLI, and worktrees.",
        },
      ],
      explain:
        "A relative symlink (../.agents/skills) resolves identically on every machine, in CI, and in any sibling Git worktree.",
      replay: "worktree-fixed",
    },
    {
      kind: "choice",
      prompt:
        "Why does linking .claude/skills to ../.agents/skills not double the Level 1 startup token cost in a client that scans both directories?",
      options: [
        {
          text: "Compliant clients resolve the canonical realpath of discovered skill folders and deduplicate entries pointing to the same target.",
          correct: true,
        },
        {
          text: "Symlinks are invisible to Node.js and Python directory scanners.",
          why: "Directory scanners follow symlinks so aliased folders work; deduplication happens via realpath comparison.",
        },
        {
          text: "Clients drop every second skill in alphabetical order when two folders exist.",
          why: "Clients deduplicate by resolved filesystem identity, not by dropping alternating skills.",
        },
        {
          text: "Level 1 catalog entries take zero tokens for symlinked folders.",
          why: "The canonical skill still uses its normal ~50 to 150 token Level 1 entry once; realpath deduplication simply prevents counting it twice.",
        },
      ],
      explain:
        "Resolving symlinks to their canonical realpath ensures each unique skill folder enters the Level 1 catalog exactly once.",
      replay: "realpath-dedup",
    },
    {
      kind: "order",
      prompt:
        "Put the skill discovery scopes in precedence order from highest priority (wins collisions) to lowest priority.",
      items: [
        "Current working directory or nested package .agents/skills/ folder.",
        "Repository root .agents/skills/ folder discovered while walking up to .git.",
        "User-global ~/.agents/skills/ folder in the developer's home directory.",
        "Built-in skills bundled with the coding agent binary.",
      ],
      explain:
        "Clients walk outward from the working directory to the Git root, then home, then built-ins, with nearer scopes overriding broader ones.",
      replay: "cwd-walk",
    },
    {
      kind: "multi",
      prompt:
        "Which clients discover project skills from .agents/skills/ natively without needing a client-specific folder name?",
      options: [
        { text: "OpenAI Codex", correct: true },
        { text: "Google Gemini CLI", correct: true },
        { text: "OpenCode", correct: true },
        {
          text: "Legacy tools that only read .github/skills/ and never scan .agents/skills/.",
          why: "Clients restricted to a vendor-specific path such as .github/skills/ will not see .agents/skills/ unless linked or configured.",
        },
      ],
      explain:
        "OpenAI Codex, Google Gemini CLI, Antigravity, and OpenCode natively scan .agents/skills/, making it the cleanest single source of truth.",
      replay: "repo-scan",
    },
  ],
})
