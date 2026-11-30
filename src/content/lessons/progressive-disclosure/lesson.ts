import { defineLesson, defineScene, md } from "@/content/author"

const scene = defineScene({
  user: { kind: "user", label: "Developer", at: [0, 1] },
  catalog: { kind: "catalog", label: "Skill catalog", at: [2, 0] },
  context: { kind: "context", label: "Context window", at: [4, 0] },
  agent: { kind: "agent", label: "Coding agent", at: [6, 0] },
  skill: { kind: "skill", label: "pdf/SKILL.md", at: [2, 1], hidden: true },
  refs: { kind: "refs", label: "forms.md", at: [4, 1], hidden: true },
  script: { kind: "script", label: "extract_fields.py", at: [6, 1], hidden: true },
  fs: { kind: "fs", label: "tax-form.pdf", at: [6, 2] },
}).steps((s) => ({
  "catalog-load": s.step(
    "At session start, only Level 1 catalog metadata enters context, spending 900 tokens for skill names and descriptions.",
    s.note("catalog", "Level 1 metadata"),
    s.send("catalog", "context", "+900 tok"),
    s.note("context", "900 tok startup"),
  ),
  prompt: s.step(
    "The developer sends a prompt to fill out tax-form.pdf, and the coding agent matches it against the catalog.",
    s.send("user", "context", "Fill out tax-form.pdf"),
    s.send("context", "agent", "match pdf skill"),
  ),
  "load-skill": s.step(
    "The agent activates Level 2 and reads pdf/SKILL.md on demand, adding 1,400 tokens of focused workflow instructions.",
    s.show("skill"),
    s.focus("skill"),
    s.send("skill", "context", "+1,400 tok"),
    s.note("context", "2,300 tok total"),
  ),
  "load-refs": s.step(
    "Because the prompt asks to fill form fields, the agent opens only forms.md for 800 tokens while reference.md stays on disk.",
    s.show("refs"),
    s.focus("refs"),
    s.send("refs", "context", "+800 tok"),
    s.note("refs", "other refs stay cold"),
  ),
  "invoke-script": s.step(
    "Instead of reading Python source code into context, the agent runs extract_fields.py in a local subprocess.",
    s.show("script"),
    s.focus("script"),
    s.send("agent", "script", "run script"),
    s.note("script", "code stays off-context"),
  ),
  "read-pdf": s.step(
    "The subprocess reads the 3 MB tax-form.pdf file directly from disk, so zero raw PDF bytes enter the context window.",
    s.send("script", "fs", "read 3 MB PDF"),
    s.send("fs", "script", "raw bytes", "data"),
    s.note("fs", "stays off-context"),
  ),
  "return-json": s.step(
    "Only the compact 90-token JSON field summary from stdout enters the context window for the agent to complete the form.",
    s.send("script", "context", "+90 tok JSON", "response"),
    s.send("context", "agent", "fields ready"),
  ),
  "budget-compare": s.step(
    "Progressive disclosure completes the run at 3,190 tokens instead of burning 100,000 tokens loading every installed skill upfront.",
    s.focus("context"),
    s.note("context", "3,190 vs 100,000 tok"),
  ),
}))

export default defineLesson({
  module: "skills",
  title: "Progressive disclosure and the context budget",
  summary:
    "How coding agents split skills across three loading tiers so 50 installed skills cost a few thousand startup tokens instead of 100,000.",
  track: "foundations",
  order: 2,
  tier: "Beginner",
  tags: [
    "progressive disclosure",
    "context window",
    "token budget",
    "catalog",
    "SKILL.md",
    "references",
    "scripts",
  ],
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
      repo: "anthropics/skills",
      title: "Anthropic skills repository (including the pdf skill)",
      url: "https://github.com/anthropics/skills",
    },
    {
      use: "link",
      title: "OpenAI Codex documentation: Build skills",
      url: "https://learn.chatgpt.com/docs/build-skills",
    },
  ],
  scene,
  body: ({ cue }) => md`## Fifty installed skills should not cost a hundred thousand tokens

Imagine an engineering organization with a mature monorepo. Over six months, teams commit 50 reusable skills covering unit tests, documentation style, cloud deployments, PDF form filling, SQL performance reviews, Terraform plans, and design system audits. Each skill has an average \`SKILL.md\` body of 2,000 tokens.

If a coding agent read all 50 \`SKILL.md\` files when a session opened, startup would burn roughly 100,000 tokens before the developer typed a single character. On a 200,000-token context window, half the available working memory would vanish immediately. Even before opening one source file or test log, the agent would be close to compaction, slow on every response, and distracted by 49 unrelated playbooks.

Coding agents avoid that cliff with **progressive disclosure**, a three-level loading architecture that keeps almost every byte on disk until the active task actually requires it.

## How the three loading levels split the context budget

Rather than treating a skill as one giant prompt blob, runtimes that implement the \`agentskills.io\` specification read a skill folder in three distinct stages.

### Level 1. Startup catalog metadata

When a session starts, the client scans skill directories and reads only the YAML frontmatter of each \`SKILL.md\`, specifically the \`name\` and \`description\` fields. A crisp metadata entry takes roughly 50 to 150 tokens. Across 50 installed skills, Level 1 totals around 4,500 tokens instead of 100,000. In a smaller 10-skill repository, like the session shown in the diagram, the full Level 1 catalog fits in about 900 tokens.

Because startup context is scarce, clients enforce strict catalog caps. OpenAI Codex budgets roughly 2% of the model's context window, or around 8,000 to 10,000 characters, for skill discovery metadata. Claude Code applies a similar character ceiling on the combined skill listing. Keeping descriptions tight is not cosmetic neatness; it determines whether all of your team's skills fit inside the startup index.

### Level 2. The SKILL.md body on trigger

The Markdown body of \`SKILL.md\` stays completely off-context until ${cue("prompt", "a developer prompt matches a skill's description")} or invokes the skill explicitly with a slash command. Only then does the client ${cue("load-skill", "load that single SKILL.md body into context")}.

The open specification recommends keeping \`SKILL.md\` under 500 lines, roughly 1,500 to 5,000 tokens. That body should act as a concise routing guide and high-level checklist, not an exhaustive encyclopedia of every edge case in your stack.

### Level 3. On-demand references, assets, and scripts

Heavy detail belongs in sibling folders inside the skill directory: \`references/\` for deep lookup guides, \`assets/\` for templates or schemas, and \`scripts/\` for executable tools. None of those files load when \`SKILL.md\` opens.

When a workflow hits a specific branch, the instructions tell the agent which file to open next. For a form-filling request, the agent ${cue("load-refs", "reads only references/forms.md for 800 tokens")} while \`references/reference.md\` stays untouched on disk.

Scripts unlock an even bigger win. When \`SKILL.md\` instructs the agent to ${cue("invoke-script", "run a Python or shell script in a subprocess")}, neither the script's source code nor the input data enters the context window. The process ${cue("read-pdf", "parses a 3 MB PDF directly on disk")} and ${cue("return-json", "prints a 90-token JSON summary to stdout")}. Only stdout touches the token budget.

\`\`\`text
.agents/skills/pdf/
  SKILL.md                     [Level 1: ~90 tok name + description at startup]
                               [Level 2: ~1,400 tok body when PDF task triggers]
  references/
    forms.md                   [Level 3: ~800 tok only when filling form fields]
    reference.md               [Level 3: ~2,200 tok stays on disk unless needed]
  assets/
    field-template.json        [Level 3: loaded or copied only during output]
  scripts/
    extract_fields.py          [Level 3 exec: 0 tok source; ~90 tok stdout only]
\`\`\`

Add the tokens from that run together: 900 tokens for the startup catalog, 1,400 tokens for \`pdf/SKILL.md\`, 800 tokens for \`forms.md\`, and 90 tokens of JSON stdout. Progressive disclosure ${cue("budget-compare", "completes the task in 3,190 tokens instead of 100,000 tokens")}.

Even at full organization scale with 50 installed skills, the math stays just as dramatic. Level 1 costs roughly 4,500 tokens at startup (50 skills at 90 tokens each). When a single PDF form task triggers Level 2 (\`1,400\` tokens), one Level 3 reference file (\`800\` tokens), and script stdout (\`90\` tokens), the total skill overhead is 6,790 tokens instead of 100,000 tokens, freeing more than 93,000 tokens of active working memory for source code, diffs, and test output.

> tradeoff: Splitting a long playbook into Level 2 instructions plus Level 3 reference files adds one extra file-read tool call when a specialized branch runs, at the benefit of keeping every ordinary run fast, cheap, and well inside the model's attention budget.

## Three failure modes that break progressive disclosure

Progressive disclosure only protects your context budget when authors respect the boundary between each tier. Teams routinely break it in three ways.

1. **Bloated Level 1 descriptions.** Writing an 800-character mini-tutorial inside the YAML \`description\` field burns through the 8,000 to 10,000 character catalog cap after just 10 or 12 skills. Once the cap is reached, the client truncates or drops later skills from discovery, and engineers wonder why newly added skills never trigger automatically.
2. **Monolith 2,500-line SKILL.md files.** Dumping every API endpoint, error code, and historical example directly into \`SKILL.md\` defeats Level 2. The moment the skill activates, 15,000 tokens flood the prompt even though 90% of those lines describe branches unrelated to the current request.
3. **Writing "Read scripts/extract.py" instead of "Run python3 scripts/extract.py".** One verb changes the token cost by orders of magnitude. Telling the agent to *read* a script copies hundreds of lines of parser code into context and tempts the model to reimplement the logic by hand. Telling the agent to *run* the script executes it out-of-process and brings back only the structured stdout.

> pitfall: Never instruct the agent to read a helper script before running it unless the skill is explicitly about editing that script. Tell the agent the exact command to execute and the output schema to expect on stdout.

## How Anthropic built the pdf skill

Anthropic's public \`pdf\` skill in \`anthropics/skills\` is a clean textbook example of three-level progressive disclosure in production. PDF handling spans dozens of messy operations: merging pages, rotating scans, extracting tables, filling AcroForm fields, and rendering previews.

Instead of cramming every library quirk into one massive prompt, the \`pdf\` skill keeps \`SKILL.md\` compact as a decision table and quick-start guide. Only when a user asks to fill interactive form fields does \`SKILL.md\` direct the agent to open \`forms.md\`. Advanced pypdfium2 and pdfplumber edge cases live separately in \`reference.md\`, costing zero tokens on routine runs.

For inspection and validation, the skill delegates heavy binary parsing to bundled Python scripts such as form field extractors and bounding-box checks. A multi-megabyte PDF document stays on the local filesystem, the Python script prints a tiny JSON report of field names and types, and the model spends its context window reasoning about the user's actual data rather than drowning in raw document structure.

In the next lesson, you will step back from token tiers to answer an architectural question every team hits early: when should a workflow live in a skill versus \`AGENTS.md\`, a deterministic hook, a subagent, or an MCP server?`,
  lab: {
    title: "Split an 800-line skill across Levels 1, 2, and 3",
    goal: "Refactor an 800-line single-file API migration skill into a concise Level 1 frontmatter description, a Level 2 SKILL.md under 180 lines, a Level 3 reference file, and an executable Level 3 script.",
    artifact: ".agents/skills/api-migration/SKILL.md, references/endpoints.md, scripts/check_routes.py",
    starter: {
      label: "Bloated single-file starter SKILL.md excerpt",
      lang: "markdown",
      code: `---
name: api-migration
description: This skill handles every step of migrating legacy v1 REST endpoints to v2 handlers including reading every OpenAPI schema, auditing auth headers, checking rate limits, rewriting response envelopes, updating SDK types, running smoke tests, and verifying backwards compatibility across all 45 legacy routes in the monorepo.
---

# API migration monolith (800 lines in original repo)

## Full legacy endpoint table (620 lines omitted)
- GET /v1/orders -> GET /v2/orders (envelope changed from items to data)
- POST /v1/orders -> POST /v2/orders (idempotency header required)
- GET /v1/invoices -> GET /v2/billing/invoices (cursor pagination)

## Route check logic (read this file and inspect manually)
Read every router file under src/routes/ and manually check for "/v1/" strings.`,
    },
    steps: [
      "Create .agents/skills/api-migration/ along with references/ and scripts/ subdirectories.",
      "Rewrite SKILL.md so the YAML description stays under 240 characters (Level 1) and the Markdown body stays under 180 lines (Level 2), pointing to references/endpoints.md only when looking up legacy route mappings.",
      "Move the long endpoint mapping table into .agents/skills/api-migration/references/endpoints.md so ordinary runs keep those lines on disk.",
      "Create .agents/skills/api-migration/scripts/check_routes.py that scans a target directory for '/v1/' route strings and prints compact JSON to stdout, then instruct SKILL.md to run python3 scripts/check_routes.py rather than reading it.",
    ],
    check: {
      command:
        "wc -c .agents/skills/api-migration/SKILL.md && wc -l .agents/skills/api-migration/SKILL.md .agents/skills/api-migration/references/endpoints.md && ls -1 .agents/skills/api-migration/scripts/check_routes.py",
      expects:
        "SKILL.md is under 180 lines with a tight frontmatter description, references/endpoints.md exists separately, and scripts/check_routes.py is present.",
    },
  },
  quiz: [
    {
      kind: "choice",
      prompt:
        "A repo installs 40 skills. Each Level 1 catalog entry averages 100 tokens, while each Level 2 SKILL.md body averages 2,000 tokens. On a turn that triggers exactly 1 skill, how many skill tokens enter context under progressive disclosure versus eager loading?",
      options: [
        { text: "6,000 tokens instead of 80,000 tokens.", correct: true },
        {
          text: "4,000 tokens instead of 80,000 tokens.",
          why: "4,000 tokens counts the 40 Level 1 catalog entries, but forgets the 2,000-token Level 2 body of the 1 triggered skill.",
        },
        {
          text: "2,100 tokens instead of 80,000 tokens.",
          why: "All 40 skills load their 100-token Level 1 catalog entries at startup (4,000 tokens), not just the 1 skill that triggered.",
        },
        {
          text: "6,000 tokens instead of 84,000 tokens.",
          why: "Each skill's 2,000-token SKILL.md already includes its frontmatter, so eager loading 40 full files costs 80,000 tokens, not 84,000.",
        },
      ],
      explain:
        "Level 1 loads 40 times 100 tokens (4,000 tokens) at startup, and Level 2 adds 2,000 tokens for the 1 active skill, totaling 6,000 tokens compared to 80,000 tokens if all 40 bodies loaded eagerly.",
      replay: "budget-compare",
    },
    {
      kind: "order",
      prompt: "Put the four events in a progressive disclosure skill run into the exact order they happen.",
      items: [
        "Session startup loads only YAML name and description metadata into the Level 1 skill catalog.",
        "A developer prompt matches a skill description and triggers Level 2 loading of SKILL.md.",
        "A specific branch in SKILL.md opens one Level 3 file from references/ while sibling references stay on disk.",
        "A Level 3 script executes in a subprocess on a local file and returns only its compact stdout summary.",
      ],
      explain:
        "Runtimes progress from Level 1 catalog metadata at startup, to Level 2 SKILL.md on trigger, to Level 3 reference files and out-of-process scripts only when needed.",
      replay: "load-skill",
    },
    {
      kind: "choice",
      prompt:
        "Why is writing 'Read scripts/extract_fields.py' inside SKILL.md a costly mistake compared to 'Run python3 scripts/extract_fields.py'?",
      options: [
        {
          text: "Reading pulls the script source code into context and invites the model to imitate it, whereas running executes out-of-process and only returns stdout.",
          correct: true,
        },
        {
          text: "Coding agents do not have file-read tools for files inside a scripts/ directory.",
          why: "Agents can read files inside scripts/, which is precisely why saying 'Read' wastes tokens loading the code into context.",
        },
        {
          text: "Running a script automatically caches the entire 3 MB PDF inside the system prompt.",
          why: "The entire benefit of subprocess execution is that raw input files stay on disk and never enter the prompt.",
        },
        {
          text: "YAML frontmatter forbids the word 'Read' anywhere inside SKILL.md.",
          why: "There is no syntax rule banning 'Read'; the problem is unnecessary token bloat and less reliable execution.",
        },
      ],
      explain:
        "Subprocess execution keeps both the script's source code and large input files out of the context window, returning only the concise stdout payload.",
      replay: "invoke-script",
    },
    {
      kind: "choice",
      prompt:
        "A team adds 25 skills to a repo, each with a 600-character YAML description. Suddenly, the last 10 skills never trigger automatically in Codex. What is the most likely cause?",
      options: [
        {
          text: "The combined descriptions exceeded the Level 1 catalog character budget (roughly 8,000 to 10,000 characters), causing later skills to be truncated or dropped from discovery.",
          correct: true,
        },
        {
          text: "Codex caps repositories at 15 total files under .agents/skills/.",
          why: "The limit is driven by the Level 1 catalog token or character budget, not a hard 15-file count.",
        },
        {
          text: "The last 10 skills exceeded Level 3 script execution timeouts at startup.",
          why: "Level 3 scripts never execute at session startup; only Level 1 metadata loads during discovery.",
        },
        {
          text: "Having more than 15 skills automatically switches the client back to reading AGENTS.md only.",
          why: "Clients do not disable skills altogether when the catalog fills; they cap or truncate discovery metadata once the budget runs out.",
        },
      ],
      explain:
        "25 descriptions at 600 characters each total 15,000 characters, which blows past an 8,000 to 10,000 character Level 1 discovery cap and drops skills from the startup catalog.",
      replay: "catalog-load",
    },
    {
      kind: "multi",
      prompt:
        "In Anthropic's pdf skill pattern, which bytes stay completely outside the context window during a form-filling run?",
      options: [
        { text: "The 3 MB binary contents of tax-form.pdf parsed by the Python script.", correct: true },
        { text: "Sibling reference files like references/reference.md that are not needed for form filling.", correct: true },
        { text: "The Python source code of scripts/extract_fields.py when the agent runs it.", correct: true },
        {
          text: "The 90-token JSON field list printed to stdout by extract_fields.py.",
          why: "Subprocess stdout is returned as the tool result so the agent can read the extracted field names and fill the form.",
        },
      ],
      explain:
        "Level 3 keeps unused reference docs, script source code, and multi-megabyte input files off-context while passing back only the compact stdout result.",
      replay: "read-pdf",
    },
    {
      kind: "choice",
      prompt:
        "Your team's api-migration skill has grown to 1,900 lines because SKILL.md includes a 1,400-line table of legacy endpoint mappings. What is the cleanest fix under progressive disclosure?",
      options: [
        {
          text: "Keep SKILL.md under 500 lines as a concise workflow guide and move the 1,400-line table into references/endpoints.md to load only when looking up a route.",
          correct: true,
        },
        {
          text: "Move all 1,900 lines into the YAML description field so the agent sees everything at startup.",
          why: "Stuffing 1,900 lines into YAML frontmatter blows the Level 1 catalog cap immediately.",
        },
        {
          text: "Copy the 1,400-line table into root AGENTS.md so SKILL.md stays short.",
          why: "Moving bulk reference tables into AGENTS.md makes the problem far worse by injecting them on every turn of every session.",
        },
        {
          text: "Minify the Markdown by removing all line breaks and headings inside SKILL.md.",
          why: "Removing whitespace barely changes token count and makes the instructions harder for both humans and models to follow.",
        },
      ],
      explain:
        "Moving bulk lookup material from Level 2 SKILL.md into Level 3 references/ keeps activation lean while preserving full detail whenever a branch actually needs it.",
      replay: "load-refs",
    },
  ],
})
