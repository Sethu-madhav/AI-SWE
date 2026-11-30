import { expect, test } from "vitest"
import { defineLesson, defineScene, md } from "@/content/author"
import { finishLesson } from "@/content/lesson"
import type { Quiz } from "@/content/quiz"
import { buildIndex, search, tokenize } from "./search"

const baseQuiz: Quiz<never> = [
  {
    kind: "choice",
    prompt: "One?",
    options: [
      { text: "x", correct: true },
      { text: "y", why: "y is wrong." },
    ],
    explain: "e",
  },
  {
    kind: "choice",
    prompt: "Two?",
    options: [
      { text: "x", correct: true },
      { text: "y", why: "y is wrong." },
    ],
    explain: "e",
  },
  { kind: "order", prompt: "Three?", items: ["a", "b", "c"], explain: "e" },
]

const scene = () =>
  defineScene({
    agent: { kind: "agent", label: "Agent", at: [0, 0] },
    skill: { kind: "skill", label: "Skill", at: [2, 0] },
  })

const skills = finishLesson(
  "skills-intro",
  defineLesson({
    title: "Skills",
    summary: "Keep workflows on disk until a prompt needs them.",
    tags: ["frontmatter"],
    track: "foundations",
    order: 1,
    tier: "Beginner",
    sources: [{ use: "link", title: "Example", url: "https://example.com" }],
    scene: scene().steps((s) => ({
      miss: s.step("The agent skips unused checklists on disk.", s.send("agent", "skill")),
      load: s.step("The agent reads the matching skill body.", s.send("skill", "agent")),
    })),
    body: () => md`## Progressive loading

The agent reads names first and bodies later. Routing happens before file reads.

### Eviction

When the context fills up, old tool outputs leave first.`,
    lab: {
      title: "Trim a bloated rule file",
      goal: "Move three runbooks into dedicated folders.",
      artifact: ".agents/skills/db-migration/SKILL.md",
      steps: ["Keep invariants in AGENTS.md.", "Create three skill folders."],
      check: { command: "wc -l AGENTS.md", expects: "Under 25 lines." },
    },
    quiz: baseQuiz,
  }),
)

const hooks = finishLesson(
  "hooks-intro",
  defineLesson({
    title: "Hooks",
    summary: "Run a shell check before a dangerous command executes.",
    tags: ["security"],
    track: "execution",
    order: 1,
    tier: "Advanced",
    sources: [{ use: "link", title: "Example", url: "https://example.com" }],
    scene: scene().steps((s) => ({
      block: s.step("The agent hits a pre-tool hook.", s.send("agent", "skill")),
    })),
    body: () => md`## Why hook

A hook blocks unsafe commands deterministically. Skills alone are advisory and rely on model memory.`,
    lab: {
      title: "Guard git commits",
      goal: "Block secrets before git commit runs.",
      artifact: ".claude/settings.json",
      steps: ["Write a scanner script.", "Register the PreToolUse hook."],
      check: { command: "bash scripts/check_secrets.sh", expects: "Exits non-zero on secrets." },
    },
    quiz: baseQuiz,
  }),
)

const index = buildIndex([skills, hooks])

test("tokenize lowercases and strips accents", () => {
  expect(tokenize("Café, ÉCOLE!")).toEqual(["cafe", "ecole"])
})

test("tokenize keeps short alphanumerics like l1 and l2", () => {
  expect(tokenize("L1 vs L2 at a 7")).toEqual(["l1", "vs", "l2", "at"])
})

test("title hit outranks body hit", () => {
  const hits = search(index, "skills")
  expect(hits[0].doc).toMatchObject({ kind: "lesson", slug: "skills-intro", title: "Skills" })
  expect(hits.some((hit) => hit.doc.kind === "section" && hit.doc.slug === "hooks-intro")).toBe(true)
})

test("exact word outranks a prefix match", () => {
  const hits = search(index, "hook")
  expect(hits.map((hit) => [hit.doc.kind, hit.doc.slug, hit.doc.title, hit.score])).toEqual([
    ["section", "hooks-intro", "Why hook", 6],
    ["lesson", "hooks-intro", "Hooks", 5],
    ["step", "hooks-intro", "Step 1", 4],
  ])
})

test("last token prefix-matches", () => {
  expect(search(index, "rout").map((hit) => hit.doc.title)).toEqual(["Progressive loading"])
  expect(search(index, "rout happens")).toEqual([])
})

test("lab doc is indexed by title, artifact, and goal with build-lab anchor", () => {
  expect(search(index, "bloated")).toMatchObject([
    {
      doc: {
        kind: "lab",
        slug: "skills-intro",
        anchor: "build-lab",
        title: "Trim a bloated rule file",
        lessonTitle: "Skills",
      },
      score: 6,
    },
  ])
  expect(search(index, "migration")).toMatchObject([
    {
      doc: {
        kind: "lab",
        slug: "skills-intro",
        anchor: "build-lab",
      },
      score: 6,
    },
  ])
  expect(search(index, "runbooks")).toMatchObject([
    {
      doc: {
        kind: "lab",
        slug: "skills-intro",
        anchor: "build-lab",
      },
      score: 2,
    },
  ])
})

test("step caption hit carries the step anchor", () => {
  expect(search(index, "checklists")).toMatchObject([
    {
      doc: { kind: "step", slug: "skills-intro", anchor: "miss", title: "Step 1", lessonTitle: "Skills" },
    },
  ])
})

test("section hit carries the heading id", () => {
  expect(search(index, "eviction")).toMatchObject([
    {
      doc: { kind: "section", anchor: "eviction", title: "Eviction" },
      snippet: { before: "", match: "", after: "When the context fills up, old tool outputs leave first." },
    },
  ])
})

test("empty query returns []", () => {
  expect(search(index, "")).toEqual([])
  expect(search(index, "   ")).toEqual([])
  expect(search(index, "a 7")).toEqual([])
})

test("limit respected", () => {
  expect(search(index, "the", 2)).toHaveLength(2)
  expect(search(index, "the").length).toBeGreaterThan(2)
})

test("tag hit scores weight 3", () => {
  expect(search(index, "frontmatter").map((hit) => [hit.doc.kind, hit.doc.slug, hit.score])).toEqual([
    ["lesson", "skills-intro", 6],
  ])
})
