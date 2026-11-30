import { defineLesson, defineScene, md } from "./author"

const scene = defineScene({
  a: { kind: "user", label: "A", at: [0, 0] },
  b: { kind: "agent", label: "B", at: [2, 0] },
}).steps((s) => ({ ask: s.step("x", s.send("a", "b")) }))

const base = {
  title: "T",
  summary: "S",
  order: 1,
  tier: "Beginner",
  sources: [{ use: "link", title: "x", url: "https://example.com" }],
  lab: {
    title: "Build",
    goal: "Goal",
    artifact: "SKILL.md",
    steps: ["Step 1", "Step 2"],
    check: { command: "ls", expects: "SKILL.md" },
  },
} as const

const quiz = [] as const

export const ok = () =>
  defineLesson({
    ...base,
    track: "foundations",
    scene,
    body: ({ cue }) => md`${cue("ask", "x")}`,
    quiz: [{ kind: "order", prompt: "p", items: ["a", "b", "c"], explain: "e", replay: "ask" }],
  })

// @ts-expect-error send to an unknown node id
export const bad1 = () => defineScene({ a: { kind: "user", label: "A", at: [0, 0] } }).steps((s) => ({ ask: s.step("x", s.send("a", "nope")) }))

// @ts-expect-error cue to an unknown step
export const bad2 = () => defineLesson({ ...base, track: "foundations", scene, body: ({ cue }) => md`${cue("nope", "x")}`, quiz })

export const bad3 = () =>
  defineLesson({
    ...base,
    track: "foundations",
    scene,
    body: () => md`x`,
    // @ts-expect-error replay of an unknown step
    quiz: [{ kind: "order", prompt: "p", items: ["a", "b", "c"], explain: "e", replay: "nope" }],
  })

export const bad4 = () =>
  defineLesson({
    ...base,
    // @ts-expect-error unknown track
    track: "nope",
    scene,
    body: () => md`x`,
    quiz,
  })
