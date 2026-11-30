import { defineScene } from "./model"
import { compile } from "./timeline"

export const fixtureScene = defineScene({
  user: { kind: "user", label: "Developer", at: [0, 0] },
  agent: { kind: "agent", label: "Coding agent", at: [2, 0] },
  skill: { kind: "skill", label: "Skill", at: [4, 0], hidden: true },
}).steps((s) => ({
  ask: s.step("The developer sends a task.", s.send("user", "agent", "migrate")),
  route: s.step(
    "The coding agent forwards it to a skill.",
    s.show("skill"),
    s.focus("agent"),
    s.send("agent", "skill", "load"),
  ),
  answer: s.step(
    "The skill guides the reply.",
    s.send("skill", "agent", "steps", "response"),
    s.send("agent", "user", "done", "response"),
  ),
  fail: s.step("The skill check fails.", s.down("skill"), s.note("agent", "validation failed")),
}))

export const fixture = compile(fixtureScene)
