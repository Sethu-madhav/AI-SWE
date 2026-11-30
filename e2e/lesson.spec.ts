import { expect, gotoReady, test } from "./fixtures"

const CHAPTER_1_LESSONS = [
  { slug: "why-skills-exist", title: "The repeated prompt problem" },
  { slug: "progressive-disclosure", title: "Progressive disclosure and the context budget" },
  { slug: "skills-vs-everything-else", title: "Skills versus rules, hooks, subagents, and MCP" },
  { slug: "skill-discovery-and-paths", title: "Where skills live and how clients discover them" },
] as const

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
  await expect(page.getByTestId("progress-count")).toHaveText("1 of 4 lessons done")
  await expect(page.getByTestId("next-lesson")).toHaveAttribute("href", "#/skills/progressive-disclosure")
})

test("Prev/Next navigation walks cleanly across all 4 Chapter 1 lessons", async ({ page }) => {
  await gotoReady(page, `/#/skills/${CHAPTER_1_LESSONS[0].slug}`)

  const nav = page.getByTestId("lesson-nav")

  // Walk forward 1.1 -> 1.2 -> 1.3 -> 1.4
  for (let i = 0; i < CHAPTER_1_LESSONS.length - 1; i += 1) {
    const current = CHAPTER_1_LESSONS[i]
    const next = CHAPTER_1_LESSONS[i + 1]
    await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", current.slug)
    const nextLink = nav.getByRole("link", { name: `${next.title} →` })
    await expect(nextLink).toHaveAttribute("href", `#/skills/${next.slug}`)
    await nextLink.click()
    await expect(page).toHaveURL(new RegExp(`#/skills/${next.slug}$`))
    await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", next.slug)
  }

  // Last lesson has no Next link
  await expect(nav.getByRole("link")).toHaveCount(1)

  // Walk backward 1.4 -> 1.3 -> 1.2 -> 1.1
  for (let i = CHAPTER_1_LESSONS.length - 1; i > 0; i -= 1) {
    const current = CHAPTER_1_LESSONS[i]
    const prev = CHAPTER_1_LESSONS[i - 1]
    await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", current.slug)
    const prevLink = nav.getByRole("link", { name: `← ${prev.title}` })
    await expect(prevLink).toHaveAttribute("href", `#/skills/${prev.slug}`)
    await prevLink.click()
    await expect(page).toHaveURL(new RegExp(`#/skills/${prev.slug}$`))
    await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", prev.slug)
  }

  // First lesson has no Prev link
  await expect(nav.getByRole("link")).toHaveCount(1)
})

test("search palette finds lesson, section, build lab, and diagram step results", async ({ page }) => {
  await gotoReady(page, "/#/")

  await page.getByTestId("search-open").click()
  const input = page.getByTestId("search-input")

  // Lesson
  await input.fill("repeated prompt")
  await expect(page.locator('[data-testid="search-result"][data-kind="lesson"]').first()).toBeVisible()

  // Section
  await input.fill("sixteen thousand")
  await expect(page.locator('[data-testid="search-result"][data-kind="section"]').first()).toBeVisible()

  // Build lab
  await input.fill("bloated")
  await expect(page.locator('[data-testid="search-result"][data-kind="lab"]').first()).toBeVisible()

  // Diagram step
  await input.fill("billing column")
  await expect(page.locator('[data-testid="search-result"][data-kind="step"]').first()).toBeVisible()
})

test("mobile viewport 390x844 has zero horizontal overflow on home and all 4 Chapter 1 lessons", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })

  await gotoReady(page, "/#/")
  const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= 390)
  expect(homeOverflow).toBe(true)

  for (const lesson of CHAPTER_1_LESSONS) {
    await gotoReady(page, `/#/skills/${lesson.slug}`)
    await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", lesson.slug)
    const lessonOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= 390)
    expect(lessonOverflow, `mobile overflow on ${lesson.slug}`).toBe(true)
  }
})
