import { expect, gotoReady, test } from "./fixtures"

test("unknown and planned module routes render NotFoundPage with link back home", async ({ page }) => {
  for (const hash of ["#/unknown", "#/mcp/transports"]) {
    await gotoReady(page, `/${hash}`)
    await expect(page.getByTestId("not-found")).toBeVisible()
    await page.getByRole("link", { name: "Back to home" }).click()
    await expect(page.getByRole("heading", { level: 1, name: "AI SWE" })).toBeVisible()
  }
})

test("#/skills/why-skills-exist renders lesson 1.1", async ({ page }) => {
  await gotoReady(page, "/#/skills/why-skills-exist")
  await expect(page.getByTestId("lesson")).toHaveAttribute("data-slug", "why-skills-exist")
  await expect(page.getByRole("heading", { level: 1, name: "The repeated prompt problem" })).toBeVisible()
})
