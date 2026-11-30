import { test as base, expect, type Page } from "@playwright/test"

interface CachedAsset {
  readonly status: number
  readonly contentType: string
  readonly body: Buffer
}

const fontCache = new Map<string, Promise<CachedAsset>>()

function fetchRemoteFont(url: string): Promise<CachedAsset> {
  const existing = fontCache.get(url)
  if (existing !== undefined) return existing

  const pending = (async (): Promise<CachedAsset> => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const buffer = Buffer.from(await response.arrayBuffer())
      const contentType = response.headers.get("content-type") ?? (url.endsWith(".css") ? "text/css" : "font/woff2")
      return { status: 200, contentType, body: buffer }
    } catch {
      return {
        status: 200,
        contentType: url.endsWith(".css") ? "text/css" : "font/woff2",
        body: Buffer.alloc(0),
      }
    }
  })()

  fontCache.set(url, pending)
  return pending
}

export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const consoleErrors: string[] = []

      await page.route("https://kevintngo.github.io/looseleaf/fonts/**", async (route) => {
        const asset = await fetchRemoteFont(route.request().url())
        await route.fulfill({
          status: asset.status,
          contentType: asset.contentType,
          body: asset.body,
        })
      })

      page.on("console", (message) => {
        if (message.type() === "error") {
          consoleErrors.push(message.text())
        }
      })
      page.on("pageerror", (error) => {
        consoleErrors.push(error.message)
      })

      await use(consoleErrors)
      expect(consoleErrors, "no console errors during the test").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export async function gotoReady(page: Page, path: string) {
  await page.goto(path)
  await page.locator("#root > *").first().waitFor()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}
