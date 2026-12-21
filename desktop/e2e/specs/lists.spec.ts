import type { Locator, Page } from "@playwright/test"

import { expect, test } from "../support/app"

const MOST_STEPS = 40

const LISTS = [
  "Status",
  "Priority",
  "Project",
  "Tags",
  "Due date",
  "Alarm",
  "Apps",
]

const WINDOWS = [
  { name: "main window", path: "/", size: { width: 1200, height: 800 } },
  {
    name: "quick capture",
    path: "/capture",
    size: { width: 640, height: 700 },
  },
]

function selectedIn(list: Locator) {
  return list.evaluate((element) =>
    [...element.querySelectorAll("[role='option']")].findIndex(
      (option) => option.getAttribute("aria-selected") === "true"
    )
  )
}

async function restMouseOn(app: Page, list: Locator) {
  const box = await list.boundingBox()
  if (!box) throw new Error("The list is not visible")
  await app.mouse.move(box.x + box.width / 2, box.y + 60)
  await app.mouse.move(box.x + box.width / 2, box.y + 50)
}

async function expectEveryStep(app: Page, list: Locator) {
  const options = list.locator("[role='option']:not([aria-disabled='true'])")
  const count = Math.min(await options.count(), MOST_STEPS)
  await restMouseOn(app, list)
  await app.waitForTimeout(100)
  const start = await selectedIn(list)
  for (let step = start + 1; step < count; step += 1) {
    await app.keyboard.press("ArrowDown")
    await app.waitForTimeout(80)
    expect(await selectedIn(list)).toBe(step)
  }
  for (let step = count - 2; step >= 0; step -= 1) {
    await app.keyboard.press("ArrowUp")
    await app.waitForTimeout(80)
    expect(await selectedIn(list)).toBe(step)
  }
}

for (const { name, path, size } of WINDOWS) {
  for (const list of LISTS) {
    test(`moves one by one through ${list} in ${name} with the mouse on it`, async ({
      app,
    }) => {
      await app.setViewportSize(size)
      await app.goto(path)
      if (path === "/") {
        await expect(app.locator("[data-task-id]").first()).toBeVisible()
        await app.keyboard.press("c")
      }
      await expect(app.getByRole("textbox", { name: "Title" })).toBeFocused()
      const form = path === "/" ? app.getByRole("dialog") : app.locator("main")
      await form.getByRole("button", { name: new RegExp(`^${list}`) }).click()
      const options = app.locator("[data-slot='command-list']")
      await expect(options.locator("[role='option']").first()).toBeVisible()
      await app.waitForTimeout(200)
      await expectEveryStep(app, options)
    })
  }
}

test("moves one by one through the actions with the mouse on them", async ({
  app,
}) => {
  await app.goto("/")
  await expect(app.locator("[data-task-id]").first()).toBeVisible()
  await app.keyboard.press("Meta+k")
  const options = app.locator("[data-slot='command-list']")
  await expect(options.locator("[role='option']").first()).toBeVisible()
  await app.waitForTimeout(200)
  await expectEveryStep(app, options)
})

test("moves one by one through the blocks with the mouse on them", async ({
  app,
}) => {
  await app.goto("/")
  await expect(app.locator("[data-task-id]").first()).toBeVisible()
  await app.keyboard.press("c")
  await app.getByRole("textbox", { name: "Description" }).click()
  await app.keyboard.type("/")
  const blocks = app.getByRole("listbox", { name: "Insert" })
  await expect(blocks).toBeVisible()
  await expectEveryStep(app, blocks)
})

test("moves row by row through the icons with the mouse on them", async ({
  app,
}) => {
  await app.goto("/")
  await expect(app.locator("[data-task-id]").first()).toBeVisible()
  await app.keyboard.press("Meta+2")
  await app.getByRole("button", { name: "Icon of Internal" }).click()
  const icons = app.getByRole("listbox", { name: "Icons" })
  await expect(icons).toBeVisible()
  await restMouseOn(app, icons)
  await app.waitForTimeout(100)
  const start = await selectedIn(icons)
  for (let row = 1; row <= 8; row += 1) {
    await app.keyboard.press("ArrowDown")
    await app.waitForTimeout(80)
    expect(await selectedIn(icons)).toBe(start + row * 10)
  }
})

for (const hour of [9, 20]) {
  test(`selects what the mouse moves to after the list scrolled at ${hour}:00`, async ({
    app,
  }) => {
    await app.clock.setFixedTime(new Date(2026, 0, 5, hour))
    await app.goto("/capture")
    await app.getByRole("button", { name: /^Alarm/ }).click()
    const options = app.locator("[data-slot='command-list']")
    await expect(options.locator("[role='option']").first()).toBeVisible()
    await restMouseOn(app, options)
    const lastStep = (await options.locator("[role='option']").count()) - 1
    for (let step = 0; step < lastStep; step += 1) {
      await app.keyboard.press("ArrowDown")
    }
    await app.waitForTimeout(100)
    const chosen = await selectedIn(options)
    await restMouseOn(app, options)
    await expect.poll(() => selectedIn(options)).toBeLessThan(chosen)
  })
}
