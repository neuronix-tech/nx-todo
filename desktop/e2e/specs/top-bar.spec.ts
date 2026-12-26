import { expect, test, type Page } from "@playwright/test"

import { installBackend, seedTask } from "../support/board"

const WIDTH = 900

async function expectNoticesInOrder(page: Page) {
  let end = 0
  for (const name of [
    "Go forward",
    /^Synced/,
    "Focus list",
    "Review",
    "Install",
  ]) {
    const button = page.getByRole("button", { name, exact: true })
    await expect(button).toBeVisible()
    const box = await button.boundingBox()
    expect(box?.x).toBeGreaterThanOrEqual(end)
    end = (box?.x ?? 0) + (box?.width ?? 0)
  }
  expect(end).toBeLessThanOrEqual(WIDTH)
}

test("leaves the same space between the actions", async ({ page }) => {
  await page.clock.install()
  await page.addInitScript(() => localStorage.setItem("update", "0.9.0"))
  await page.addInitScript(installBackend, [seedTask({ title: "Fix login" })])
  await page.goto("/")
  await page.clock.runFor(5000)
  await expect(page.getByText("Update detected")).toBeVisible()
  const gaps = await page
    .getByRole("button", { name: "Focus list", exact: true })
    .evaluate((button) => {
      const boxes = [...(button.parentElement?.children ?? [])].map((action) =>
        action.getBoundingClientRect()
      )
      const sync = button.previousElementSibling?.querySelector("button")
      const syncEnd = sync?.getBoundingClientRect().right
      return {
        between: boxes
          .slice(1)
          .map((box, index) =>
            Math.round(box.left - (boxes[index]?.right ?? 0))
          ),
        afterSync: Math.round((boxes[0]?.right ?? 0) - (syncEnd ?? 0)),
      }
    })
  expect(gaps).toEqual({ between: [8, 8], afterSync: 0 })
})

test("keeps the focus list in place while the apps sync", async ({ page }) => {
  await page.addInitScript(installBackend, [seedTask({ title: "Fix login" })])
  await page.goto("/")
  const focus = page.getByRole("button", { name: "Focus list", exact: true })
  const sync = focus.locator("xpath=preceding-sibling::div//button")
  await expect(sync).toHaveText(/^Synced/)
  const before = await focus.boundingBox()
  const wide = await sync.boundingBox()
  await sync.evaluate((button) => {
    const label = button.querySelector("span:last-child")
    if (label) label.textContent = "Syncing..."
  })
  expect((await sync.boundingBox())?.width).toBeLessThan(wide?.width ?? 0)
  expect(await focus.boundingBox()).toEqual(before)
})

test("fits every notice in the narrowest window", async ({ page }) => {
  await page.setViewportSize({ width: WIDTH, height: 600 })
  await page.clock.install()
  await page.addInitScript(() => {
    localStorage.setItem("finishedReview", "true")
    localStorage.setItem("update", "0.9.0")
  })
  await page.addInitScript(installBackend, [
    seedTask({ title: "Fix login", finishedWork: { openItem: null } }),
  ])
  await page.goto("/")
  await page.clock.runFor(5000)
  await expectNoticesInOrder(page)
  await page.getByRole("button", { name: "Toggle sidebar" }).click()
  await page.clock.runFor(1000)
  await expect
    .poll(async () => (await page.getByRole("main").boundingBox())?.x)
    .toBe(0)
  await expectNoticesInOrder(page)
})
