import { expect, test } from "vitest"
import { grade } from "@/content/quiz"
import lesson from "./lesson"

test("skills-vs-everything-else intended answer key scores 6/6 and passes", () => {
  const answers = [0, 0, 0, [0, 1, 2], 0, [0, 1, 2, 3]] as const
  const result = grade(lesson.quiz, answers)

  expect(result.total).toBe(6)
  expect(result.correct).toBe(6)
  expect(result.passed).toBe(true)
  expect(result.perQuestion.every((item) => item.correct)).toBe(true)
})
