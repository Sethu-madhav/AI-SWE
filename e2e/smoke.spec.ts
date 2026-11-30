import { expect, gotoReady, test } from "./fixtures"

test("boots #/ on root server with zero console errors", async ({ page }) => {
  await gotoReady(page, "/#/")
  await expect(page.getByRole("heading", { level: 1, name: "AI SWE" })).toBeVisible()
})

test("boots #/ under /ai-swe/ subpath with zero console errors", async ({ page }) => {
  await gotoReady(page, "http://localhost:4174/ai-swe/#/")
  await expect(page.getByRole("heading", { level: 1, name: "AI SWE" })).toBeVisible()
  await page.locator('[data-testid="lesson-card"][data-slug="why-skills-exist"]').click()
  await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", "why-skills-exist")
})
