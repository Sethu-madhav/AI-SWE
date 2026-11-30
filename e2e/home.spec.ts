import { expect, gotoReady, test } from "./fixtures"

const CHAPTER_1_SLUGS = [
  "why-skills-exist",
  "progressive-disclosure",
  "skills-vs-everything-else",
  "skill-discovery-and-paths",
] as const

test("renders AI SWE modules, progress count, Chapter 1 cards in order, and navigates to lesson 1.1", async ({
  page,
}) => {
  await gotoReady(page, "/#/")

  const modules = page.getByTestId("modules")
  await expect(modules.locator('[data-module="skills"]')).toContainText("Agent skills")
  await expect(modules.locator('[data-module="skills"]')).toContainText("Live · Module 1")
  await expect(modules.locator('[data-module="mcp"]')).toContainText("Model Context Protocol")
  await expect(modules.locator('[data-module="mcp"]')).toContainText("Coming soon")
  await expect(modules.locator('[data-module="agents"]')).toContainText("AI agent loops")
  await expect(modules.locator('[data-module="agents"]')).toContainText("Coming soon")

  await expect(page.getByTestId("progress-count")).toHaveText("0 of 4 lessons done")

  const cards = page.locator('[data-testid="track"][data-track="foundations"] [data-testid="lesson-card"]')
  await expect(cards).toHaveCount(4)
  const slugs = await cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-slug")))
  expect(slugs).toEqual(CHAPTER_1_SLUGS)

  const nextLesson = page.getByTestId("next-lesson")
  await expect(nextLesson).toHaveAttribute("href", "#/skills/why-skills-exist")
  await nextLesson.click()

  await expect(page).toHaveURL(/#\/skills\/why-skills-exist$/)
  await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", "why-skills-exist")
})
