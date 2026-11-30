import { expect, test } from "vitest"
import { defineLesson, defineScene, md } from "./author"
import { buildCurriculum, curriculum, MODULES, neighbors, TRACKS, type TrackId } from "./curriculum"
import type { BuildLab } from "./lesson"
import type { Quiz } from "./quiz"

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

const baseLab: BuildLab = {
  title: "Split a checklist",
  goal: "Move a task workflow into a skill folder.",
  artifact: ".agents/skills/demo/SKILL.md",
  steps: ["Create the folder.", "Write SKILL.md."],
  check: { command: "ls .agents/skills/demo/SKILL.md", expects: "The file path is printed." },
}

const makeDraft = (quiz: Quiz<never>, lab: BuildLab = baseLab) =>
  defineLesson({
    title: "Fake",
    summary: "A fake lesson for tests.",
    track: "authoring",
    order: 1,
    tier: "Beginner",
    sources: [{ use: "link", title: "Example", url: "https://example.com" }],
    scene: defineScene({
      a: { kind: "user", label: "A", at: [0, 0] },
      b: { kind: "agent", label: "B", at: [2, 0] },
    }).steps((s) => ({ ask: s.step("A asks B.", s.send("a", "b")) })),
    body: () => md`Text.`,
    lab,
    quiz,
  })

const baseDraft = makeDraft(baseQuiz)

const draft = (track: TrackId, order: number) => ({ default: { ...baseDraft, track, order } })
const key = (slug: string) => `./lessons/${slug}/lesson.ts`

test("slug comes from folder", () => {
  const c = buildCurriculum({ [key("skill-basics")]: draft("authoring", 1) })
  expect(c.flat[0].slug).toBe("skill-basics")
  expect(c.flat[0].module).toBe("skills")
})

test("non-kebab folder throws", () => {
  expect(() => buildCurriculum({ [key("SkillBasics")]: draft("authoring", 1) })).toThrow(/is not kebab-case/)
  expect(() => buildCurriculum({ [key("skill_basics")]: draft("authoring", 1) })).toThrow(/is not kebab-case/)
  expect(() => buildCurriculum({ [key("skill--basics")]: draft("authoring", 1) })).toThrow(/is not kebab-case/)
  expect(() => buildCurriculum({ "./other/x/lesson.ts": draft("authoring", 1) })).toThrow(
    "unexpected lesson path",
  )
  expect(() => buildCurriculum({ [key("x")]: {} })).toThrow(
    "./lessons/x/lesson.ts has no default export",
  )
})

test("tracks in TRACKS order", () => {
  const c = buildCurriculum({
    [key("d")]: draft("evals", 1),
    [key("f")]: draft("foundations", 1),
    [key("e")]: draft("authoring", 1),
  })

  expect(c.tracks.map((track) => track.id)).toEqual(["foundations", "authoring", "evals"])
})

test("lessons sorted by order, fractions allowed", () => {
  const c = buildCurriculum({
    [key("a")]: draft("authoring", 3),
    [key("b")]: draft("authoring", 1),
    [key("c")]: draft("authoring", 2.5),
  })

  expect(c.flat.map((lesson) => lesson.order)).toEqual([1, 2.5, 3])
})

test("empty tracks omitted", () => {
  const c = buildCurriculum({ [key("only")]: draft("patterns", 1) })
  expect(c.tracks).toHaveLength(1)
  expect(c.tracks[0].id).toBe("patterns")
})

test("duplicate track+order throws", () => {
  const c = () =>
    buildCurriculum({
      [key("one")]: draft("authoring", 2),
      [key("two")]: draft("authoring", 2),
    })

  expect(c).toThrow("one and two share order 2 in track authoring")
})

test("neighbors cross track boundaries", () => {
  const c = buildCurriculum({
    [key("f")]: draft("foundations", 1),
    [key("e")]: draft("authoring", 1),
  })

  expect(neighbors(c, "f").next?.slug).toBe("e")
  expect(neighbors(c, "e").prev?.slug).toBe("f")
})

test("first lesson has no prev", () => {
  const c = buildCurriculum({
    [key("f")]: draft("foundations", 1),
    [key("e")]: draft("authoring", 1),
  })

  expect(neighbors(c, "f")).not.toHaveProperty("prev")
  expect(neighbors(c, "e")).not.toHaveProperty("next")
  expect(neighbors(c, "nope")).toEqual({})
})

test("defineLesson throws with quiz and lab problems", () => {
  const first = baseQuiz[0]
  const third = baseQuiz[2]
  const bad = {
    kind: "choice",
    prompt: "Bad?",
    options: [
      { text: "x", why: "wrong" },
      { text: "y", why: "wrong" },
    ],
    explain: "e",
  } as const

  expect(() => makeDraft([first, third])).toThrow('lesson "Fake": quiz needs at least 3 questions')
  expect(() => makeDraft([first, bad, third])).toThrow(
    'lesson "Fake": question 2: choice needs exactly 1 correct option',
  )
  expect(() =>
    makeDraft(baseQuiz, {
      ...baseLab,
      title: "",
      check: { command: "", expects: "" },
    }),
  ).toThrow("lab needs a non-empty title")
})

test("MODULES and TRACKS list modules and 7 chapters in order", () => {
  expect(MODULES.map((m) => [m.id, m.status])).toEqual([
    ["skills", "live"],
    ["mcp", "planned"],
    ["agents", "planned"],
  ])
  expect(TRACKS.map((track) => track.id)).toEqual([
    "foundations",
    "authoring",
    "architecture",
    "execution",
    "patterns",
    "evals",
    "production",
  ])
})

test("the real curriculum holds the why-skills-exist lesson", () => {
  const lesson = curriculum.bySlug.get("why-skills-exist")

  expect(curriculum.tracks.map((track) => track.id)).toEqual(["foundations"])
  expect(lesson?.module).toBe("skills")
  expect(lesson?.order).toBe(1)
  expect(lesson?.tier).toBe("Beginner")
  expect(lesson?.timeline.steps).toHaveLength(8)
  expect(lesson?.quiz).toHaveLength(6)
  expect(lesson?.sources).toHaveLength(4)
})

test("finishLesson counts reading and scene time and defaults tags", () => {
  const short = buildCurriculum({
    [key("a")]: { default: { ...baseDraft, body: { ...baseDraft.body, words: 200 } } },
  })
  const long = buildCurriculum({
    [key("a")]: { default: { ...baseDraft, body: { ...baseDraft.body, words: 400 } } },
  })

  expect(short.bySlug.get("a")?.minutes).toBe(2)
  expect(long.bySlug.get("a")?.minutes).toBe(3)
  expect(baseDraft.tags).toEqual([])
})
