import { expect, gotoReady, test } from "./fixtures"

test("prose cue jumps diagram and Next/Previous buttons step through scenes", async ({ page }) => {
  await gotoReady(page, "/#/skills/why-skills-exist")

  const scene = page.getByTestId("scene")
  await expect(scene).toHaveAttribute("data-step-id", "paste")
  await expect(page.getByTestId("step-count")).toHaveText("Step 1 of 8")

  const cue = page.locator('[data-cue="split"]').first()
  await cue.click()
  await expect(scene).toHaveAttribute("data-step-id", "split")
  await expect(cue).toHaveAttribute("data-active", "")
  await expect(page.getByTestId("step-count")).toHaveText("Step 5 of 8")

  await page.getByRole("button", { name: "Next step" }).click()
  await expect(page.getByTestId("step-count")).toHaveText("Step 6 of 8")
  await expect(scene).toHaveAttribute("data-step-id", "clean-rename")

  await page.getByRole("button", { name: "Previous step" }).click()
  await expect(page.getByTestId("step-count")).toHaveText("Step 5 of 8")
  await expect(scene).toHaveAttribute("data-step-id", "split")
})

test("build lab completion persists across page reload", async ({ page }) => {
  await gotoReady(page, "/#/skills/why-skills-exist")

  const lab = page.getByTestId("build-lab")
  const checkbox = lab.getByTestId("lab-done-checkbox")
  await expect(checkbox).toHaveAttribute("data-state", "unchecked")

  await checkbox.click()
  await expect(checkbox).toHaveAttribute("data-state", "checked")
  await expect(lab).toContainText("Verified locally on this device")

  await page.reload()
  await page.locator("#root > *").first().waitFor()
  await expect(page.getByTestId("lab-done-checkbox")).toHaveAttribute("data-state", "checked")
  await expect(page.getByTestId("build-lab")).toContainText("Verified locally on this device")
})

test("completing the quiz scores 6/6 Passed and updates status across reload", async ({ page }) => {
  await gotoReady(page, "/#/skills/why-skills-exist")

  const quiz = page.getByTestId("quiz")

  // Q1 (multi): options 0 and 1
  await quiz.getByLabel("Always use pnpm instead of npm or yarn in this repository.").click()
  await quiz.getByLabel("Run pnpm test before finishing any code edit.").click()
  await quiz.getByRole("button", { name: "Next" }).click()

  // Q2 (choice): option 0
  await quiz.getByLabel("16,800 tokens instead of 480,000 tokens.").click()
  await quiz.getByRole("button", { name: "Next" }).click()

  // Q3 (choice): option 0
  await quiz.getByLabel("Irrelevant checklists crowd context, dilute attention, and introduce rules that conflict with the active task.").click()
  await quiz.getByRole("button", { name: "Next" }).click()

  // Q4 (choice): option 0
  await quiz.getByLabel("Procedures drift across teammates with no Git history, pull request review, or shared source of truth.").click()
  await quiz.getByRole("button", { name: "Next" }).click()

  // Q5 (order): sort items so data-item is [0, 1, 2, 3]
  const orderList = quiz.getByTestId("quiz-order")
  for (let item = 0; item < 4; item += 1) {
    while (true) {
      const order = await orderList.locator("li").evaluateAll((els) =>
        els.map((el) => Number(el.getAttribute("data-item"))),
      )
      const pos = order.indexOf(item)
      if (pos <= item) break
      await orderList.locator(`li[data-item="${item}"] button`).first().click()
    }
  }
  await quiz.getByRole("button", { name: "Next" }).click()

  // Q6 (choice): option 0
  await quiz.getByLabel("Short, always-true repository invariants such as the package manager, directory layout, and verification command.").click()
  await quiz.getByRole("button", { name: "Submit" }).click()

  await expect(page.getByTestId("quiz-score")).toHaveText("6/6")
  await expect(page.getByTestId("quiz-verdict")).toHaveAttribute("data-passed", "true")
  await expect(page.getByTestId("quiz-verdict")).toHaveText("Passed")

  await expect(page.locator('[data-testid="sidebar"] [data-testid="lesson-status"][data-slug="why-skills-exist"]')).toHaveAttribute("data-status", "done")

  await page.reload()
  await page.locator("#root > *").first().waitFor()
  await expect(page.locator('[data-testid="sidebar"] [data-testid="lesson-status"][data-slug="why-skills-exist"]')).toHaveAttribute("data-status", "done")

  await gotoReady(page, "/#/")
  await expect(page.getByTestId("progress-count")).toHaveText("1 of 1 lessons done")
  await expect(page.getByTestId("all-done")).toBeVisible()
})

test("search palette finds lesson, section, build lab, and diagram step results", async ({ page }) => {
  await gotoReady(page, "/#/")

  await page.getByTestId("search-open").click()
  const input = page.getByTestId("search-input")

  // Lesson
  await input.fill("repeated prompt")
  await expect(page.locator('[data-testid="search-result"][data-kind="lesson"]')).toBeVisible()

  // Section
  await input.fill("sixteen thousand")
  await expect(page.locator('[data-testid="search-result"][data-kind="section"]')).toBeVisible()

  // Build lab
  await input.fill("bloated")
  await expect(page.locator('[data-testid="search-result"][data-kind="lab"]')).toBeVisible()

  // Diagram step
  await input.fill("billing column")
  await expect(page.locator('[data-testid="search-result"][data-kind="step"]')).toBeVisible()
})

test("mobile viewport 390x844 has zero horizontal overflow on home and lesson pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })

  await gotoReady(page, "/#/")
  const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= 390)
  expect(homeOverflow).toBe(true)

  await gotoReady(page, "/#/skills/why-skills-exist")
  const lessonOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= 390)
  expect(lessonOverflow).toBe(true)
})
