import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"

const SLIDE_MS = 350

function toggleButton(app: Page) {
  return app.getByRole("button", { name: "Toggle sidebar" })
}

function followBoard(app: Page): Promise<number[]> {
  return app.evaluate(
    (duration) =>
      new Promise<number[]>((resolve) => {
        const positions: number[] = []
        const start = performance.now()
        function read() {
          const board = document.querySelector("[data-task-id]")
          positions.push(board?.getBoundingClientRect().x ?? -1)
          if (performance.now() - start < duration) requestAnimationFrame(read)
          else resolve(positions)
        }
        read()
      }),
    SLIDE_MS
  )
}

async function edges(app: Page) {
  const sidebar = await app
    .locator("[data-slot=sidebar-container]")
    .boundingBox()
  const main = await app.getByRole("main").boundingBox()
  if (!sidebar || !main) throw new Error("The layout is not visible.")
  return { sidebar: sidebar.x + sidebar.width, main: main.x }
}

test("slides in one direction and keeps its button in place", async ({
  app,
}) => {
  const before = await toggleButton(app).boundingBox()
  for (const direction of [-1, 1]) {
    const following = followBoard(app)
    await toggleButton(app).click()
    const positions = await following
    const sorted = [...positions].sort((a, b) => (a - b) * direction)
    expect(positions).toEqual(sorted)
    expect(new Set(positions).size).toBeGreaterThan(2)
    expect(await toggleButton(app).boundingBox()).toEqual(before)
  }
})

test("never covers the board while it is resized", async ({ app }) => {
  const handle = await app
    .getByRole("separator", { name: "Resize sidebar" })
    .boundingBox()
  if (!handle) throw new Error("The handle is not visible.")
  await app.mouse.move(handle.x + 4, 400)
  await app.mouse.down()
  for (const x of [300, 350, 280]) {
    await app.mouse.move(x, 400)
    const { sidebar, main } = await edges(app)
    expect(Math.abs(sidebar - main)).toBeLessThanOrEqual(1)
  }
  await app.mouse.up()
})

test("cannot be used or resized while it is closed", async ({ app }) => {
  await app.keyboard.press("[")
  await expect.poll(async () => (await edges(app)).main).toBe(0)
  await app.mouse.move(1, 400)
  await app.mouse.down()
  await app.mouse.move(300, 400)
  await app.mouse.up()
  await app.keyboard.press("[")
  await expect.poll(async () => (await edges(app)).main).toBe(260)
  await app.getByRole("link", { name: "Settings" }).focus()
  await app.keyboard.press("[")
  await expect(app.getByRole("link", { name: "Settings" })).not.toBeFocused()
})

test("ignores its key while it is held or a dialog is open", async ({
  app,
}) => {
  await app.keyboard.down("[")
  await app.keyboard.down("[")
  await app.keyboard.up("[")
  await expect.poll(async () => (await edges(app)).main).toBe(0)
  await card(app, "Review design").hover()
  await app.keyboard.press("s")
  await app.keyboard.press("Tab")
  await app.keyboard.press("[")
  await app.waitForTimeout(SLIDE_MS)
  expect((await edges(app)).main).toBe(0)
})

test("slides the same way with a task open", async ({ app }) => {
  await card(app, "Review design").click()
  await toggleButton(app).click()
  await expect.poll(async () => (await edges(app)).main).toBe(0)
  await toggleButton(app).click()
  await expect.poll(async () => (await edges(app)).main).toBe(260)
  await expect(app.getByRole("textbox", { name: "Title" })).toBeVisible()
})

test("leaves no button highlighted after a click and a shortcut", async ({
  app,
}) => {
  await app.getByRole("button", { name: "List", exact: true }).click()
  await toggleButton(app).click()
  await app.keyboard.press("[")
  expect(await app.locator("button:focus-visible").count()).toBe(0)
})

test("collapses and expands every section with one click or one key", async ({
  app,
}) => {
  const high = app.getByRole("link", { name: /^High/ })
  await app.getByRole("button", { name: "Collapse all sections" }).click()
  await expect(high).toHaveCount(0)
  await app.getByRole("button", { name: "Expand all sections" }).click()
  await expect(high).toBeVisible()
  await app.keyboard.press("Meta+Alt+p")
  await expect(high).toHaveCount(0)
  await app.getByRole("button", { name: "Priority" }).click()
  await expect(high).toBeVisible()
})

test("selects exactly one page, whatever is clicked", async ({ app }) => {
  const sidebar = app.locator("[data-slot=sidebar-container]")
  const selected = sidebar.locator("a[data-active]")
  const links = sidebar.getByRole("link")
  const total = await links.count()
  expect(total).toBeGreaterThan(18)
  for (let index = 0; index < total; index++) {
    await links.nth(index).click()
    await expect(selected).toHaveCount(1)
    await expect(selected).toHaveAttribute(
      "href",
      (await links.nth(index).getAttribute("href")) ?? ""
    )
  }
  await links.first().click()
  await card(app, "Review design").click()
  await expect(selected).toHaveCount(1)
})
