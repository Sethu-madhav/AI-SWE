import { expect, test } from "vitest"
import { checkUnslop } from "./unslop"

test("checkUnslop passes clean prose", () => {
  expect(
    checkUnslop(
      "Keep AGENTS.md under 25 lines and move repeatable runbooks into .agents/skills/db-migration/SKILL.md.",
      "body",
    ),
  ).toEqual([])
})

test("checkUnslop flags em dashes, en dashes, and spaced hyphens", () => {
  expect(checkUnslop("Fast\u2014very fast.", "p1")).toEqual(["p1: contains em dash"])
  expect(checkUnslop("Pages 1\u20135.", "p2")).toEqual(["p2: contains en dash"])
  expect(checkUnslop("Rules - always loaded.", "p3")).toEqual(["p3: contains spaced hyphen dash"])
})

test("checkUnslop flags curly quotes and decorative emojis", () => {
  expect(checkUnslop("Use \u201cskills\u201d here.", "q1")).toEqual(["q1: contains curly quotes"])
  expect(checkUnslop("It\u2019s ready.", "q2")).toEqual(["q2: contains curly quotes"])
  expect(checkUnslop("Ship fast \uD83D\uDE80", "e1")).toEqual(["e1: contains decorative emoji"])
})

test("checkUnslop flags banned filler vocabulary", () => {
  expect(checkUnslop("This crucial step can leverage a vibrant paradigm.", "f1")).toEqual([
    'f1: contains banned filler "crucial"',
    'f1: contains banned filler "leverage"',
    'f1: contains banned filler "vibrant"',
    'f1: contains banned filler "paradigm"',
  ])
  expect(checkUnslop("The file serves as a north star.", "f2")).toEqual([
    'f2: contains banned filler "serves as"',
    'f2: contains banned filler "north star"',
  ])
})
