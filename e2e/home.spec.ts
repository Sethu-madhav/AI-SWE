import { expect, gotoReady, test } from "./fixtures"

test("renders AI SWE modules, progress count, and navigates to lesson 1.1", async ({ page }) => {
  await gotoReady(page, "/#/")

  const modules = page.getByTestId("modules")
  await expect(modules.locator('[data-module="skills"]')).toContainText("Agent skills")
  await expect(modules.locator('[data-module="skills"]')).toContainText("Live · Module 1")
  await expect(modules.locator('[data-module="mcp"]')).toContainText("Model Context Protocol")
  await expect(modules.locator('[data-module="mcp"]')).toContainText("Coming soon")
  await expect(modules.locator('[data-module="agents"]')).toContainText("AI agent loops")
  await expect(modules.locator('[data-module="agents"]')).toContainText("Coming soon")

  await expect(page.getByTestId("progress-count")).toHaveText("0 of 1 lessons done")

  const nextLesson = page.getByTestId("next-lesson")
  await expect(nextLesson).toHaveAttribute("href", "#/skills/why-skills-exist")
  await nextLesson.click()

  await expect(page).toHaveURL(/#\/skills\/why-skills-exist$/)
  await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", "why-skills-exist")
})
