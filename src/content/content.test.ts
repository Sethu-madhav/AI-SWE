import { describe, expect, test } from "vitest"
import { curriculum } from "./curriculum"
import { blockText } from "./prose"
import { SOURCES } from "./sources"
import { checkUnslop } from "./unslop"
import { lintLayout } from "@/scene/layout"

describe.each(curriculum.flat.map((lesson) => [lesson.slug, lesson] as const))(
  "lesson %s",
  (_slug, lesson) => {
    test("link sources with a repo point inside that repo's url", () => {
      for (const source of lesson.sources) {
        if (source.repo !== undefined) {
          expect(source.url.startsWith(SOURCES[source.repo].url)).toBe(true)
        }
      }
    })

    test("scene layout: no edge crosses a node, all nodes on the grid", () => {
      expect(lintLayout(lesson.timeline)).toEqual([])
    })

    test("every scene step except the first is cued in the text", () => {
      for (const step of lesson.timeline.steps.slice(1)) {
        expect(lesson.body.cues).toContain(step.id)
      }
    })

    test("has a summary under 160 chars and at least 5 quiz questions", () => {
      expect(lesson.summary.length).toBeLessThan(160)
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(5)
    })

    test("passes unslop checks across title, summary, prose, scene, lab, and quiz", () => {
      const issues: string[] = [
        ...checkUnslop(lesson.title, "title"),
        ...checkUnslop(lesson.summary, "summary"),
      ]

      lesson.body.blocks.forEach((block, index) => {
        if (block.t === "code") return
        issues.push(...checkUnslop(blockText(block), `body[${index}]`))
      })

      for (const step of lesson.timeline.steps) {
        issues.push(...checkUnslop(step.caption, `scene.${step.id}`))
      }

      issues.push(...checkUnslop(lesson.lab.title, "lab.title"))
      issues.push(...checkUnslop(lesson.lab.goal, "lab.goal"))
      issues.push(...checkUnslop(lesson.lab.artifact, "lab.artifact"))
      if (lesson.lab.starter !== undefined) {
        issues.push(...checkUnslop(lesson.lab.starter.label, "lab.starter.label"))
      }
      lesson.lab.steps.forEach((step, index) => {
        issues.push(...checkUnslop(step, `lab.steps[${index}]`))
      })
      issues.push(...checkUnslop(lesson.lab.check.expects, "lab.check.expects"))

      lesson.quiz.forEach((question, qIndex) => {
        issues.push(...checkUnslop(question.prompt, `quiz[${qIndex}].prompt`))
        issues.push(...checkUnslop(question.explain, `quiz[${qIndex}].explain`))
        if (question.kind === "order") {
          question.items.forEach((item, iIndex) => {
            issues.push(...checkUnslop(item, `quiz[${qIndex}].items[${iIndex}]`))
          })
        } else {
          question.options.forEach((option, oIndex) => {
            issues.push(...checkUnslop(option.text, `quiz[${qIndex}].options[${oIndex}].text`))
            if (option.why !== undefined) {
              issues.push(...checkUnslop(option.why, `quiz[${qIndex}].options[${oIndex}].why`))
            }
          })
        }
      })

      expect(issues).toEqual([])
    })
  },
)
