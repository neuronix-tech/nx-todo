import type { Page } from "@playwright/test"

import { card, expect } from "../support/app"
import { openBoard, rows, selected, test } from "../support/rows"
import { seedTask } from "../support/board"

const EMPTY_SPOT = { x: 900, y: 800 }
const LAYOUTS = ["Board", "List", "Table", "Calendar"]

function highlighted(page: Page) {
  return page.locator("[data-task-id][data-highlighted]")
}

function marked(page: Page, layout: string) {
  return layout === "Calendar"
    ? page.locator("[data-task-id].border-ring")
    : highlighted(page)
}

async function moveToEmptySpot(page: Page) {
  await page.mouse.move(EMPTY_SPOT.x, EMPTY_SPOT.y)
}

for (const layout of LAYOUTS) {
  test(`${layout}: a task is highlighted only while the pointer is over it`, async ({
    page,
  }) => {
    await openBoard(page, rows(4), layout)
    const task = card(page, "Task 2")
    await task.hover()
    await expect(marked(page, layout)).toHaveCount(1)
    await moveToEmptySpot(page)
    await expect(marked(page, layout)).toHaveCount(0)
    await task.hover()
    await expect(marked(page, layout)).toHaveCount(1)
    await page.getByRole("link", { name: "Settings" }).hover()
    await expect(marked(page, layout)).toHaveCount(0)
  })

  test(`${layout}: the arrows keep the highlight until the mouse moves`, async ({
    page,
  }) => {
    await openBoard(page, rows(4), layout)
    await moveToEmptySpot(page)
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await expect(marked(page, layout)).toHaveAttribute("aria-label", "Task 2")
    await moveToEmptySpot(page)
    await expect(marked(page, layout)).toHaveAttribute("aria-label", "Task 2")
    await page.mouse.move(EMPTY_SPOT.x + 1, EMPTY_SPOT.y)
    await expect(marked(page, layout)).toHaveCount(0)
  })
}

test("a shortcut changes nothing once the pointer leaves the task", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("x")
  await card(page, "Task 3").hover()
  await moveToEmptySpot(page)
  await page.keyboard.press("x")
  expect(await selected(page)).toEqual(["Task 2"])
  await page.keyboard.press("Escape")
  await page.keyboard.press("p")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("the mouse reaches the quick view without losing its task", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("Space")
  const view = page.getByRole("complementary", { name: "Quick view" })
  await moveToEmptySpot(page)
  await view.hover()
  await expect(view).toContainText("Task 2")
  await expect(highlighted(page)).toHaveAttribute("aria-label", "Task 2")
  await page.keyboard.press("Space")
  await expect(view).toHaveCount(0)
  await moveToEmptySpot(page)
  await expect(highlighted(page)).toHaveCount(0)
})

test("the mouse can move while the command menu acts on the task", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("Meta+k")
  await expect(page.getByRole("dialog")).toBeVisible()
  await moveToEmptySpot(page)
  await expect(highlighted(page)).toHaveAttribute("aria-label", "Task 2")
})

test("closing a task returns to it after moving the mouse", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").click()
  await expect(page.getByRole("textbox", { name: "Description" })).toBeVisible()
  await moveToEmptySpot(page)
  await page.keyboard.press("Escape")
  await expect(highlighted(page)).toHaveAttribute("aria-label", "Task 2")
})

for (const layout of ["Board", "List", "Table"]) {
  test(`${layout}: without a highlight the arrows start at the first task in view`, async ({
    page,
  }) => {
    await openBoard(page, rows(80), layout)
    await card(page, "Task 3").first().hover()
    await page.mouse.wheel(0, 1000)
    await expect(card(page, "Task 1").first()).not.toBeInViewport()
    await page.getByRole("link", { name: "Settings" }).hover()
    await expect(highlighted(page)).toHaveCount(0)
    await page.keyboard.press("ArrowDown")
    await expect(highlighted(page)).toBeInViewport({ ratio: 1 })
    await expect(card(page, "Task 1").first()).not.toBeInViewport()
  })
}

for (const layout of ["List", "Table"]) {
  test(`${layout}: a clicked header is highlighted until the mouse moves`, async ({
    page,
  }) => {
    await openBoard(page, rows(4), layout)
    const header = page
      .getByRole("button", { name: "To do" })
      .and(page.locator("[aria-expanded]"))
    for (const isExpanded of ["false", "true"]) {
      await header.click()
      await expect(header).toHaveAttribute("aria-expanded", isExpanded)
      await expect(header).toHaveAttribute("data-highlighted")
      await header.hover({ position: { x: 300, y: 10 } })
      await expect(header).not.toHaveAttribute("data-highlighted")
    }
  })
}

test("the arrows start in view when the highlighted task is in another tab", async ({
  page,
}) => {
  const later = seedTask({
    id: "later",
    number: 90,
    title: "Later",
    statusId: "backlog",
  })
  await openBoard(page, [...rows(80), later], "List")
  await card(page, "Task 3").first().hover()
  await page.mouse.wheel(0, 1000)
  await expect(card(page, "Task 1").first()).not.toBeInViewport()
  await page.getByRole("link", { name: "Settings" }).hover()
  await page.keyboard.press("2")
  await expect(card(page, "Later")).toBeVisible()
  await page.keyboard.press("ArrowDown")
  await expect(highlighted(page)).toHaveAttribute("aria-label", "Later")
  await page.keyboard.press("1")
  await expect(card(page, "Later")).toHaveCount(0)
  await expect(card(page, "Task 1").first()).not.toBeInViewport()
  await page.keyboard.press("ArrowDown")
  await expect(highlighted(page)).toBeInViewport({ ratio: 1 })
  await expect(card(page, "Task 1").first()).not.toBeInViewport()
})

test("a clicked header near the bottom stays under the pointer", async ({
  page,
}) => {
  const started = rows(1, {
    id: "started",
    title: "Started",
    statusId: "in-progress",
  })
  await openBoard(page, [...rows(60), ...started], "List")
  const header = page
    .getByRole("button", { name: "To do" })
    .and(page.locator("[aria-expanded]"))
  await expect(card(page, "Started")).toBeVisible()
  const before = await header.boundingBox()
  if (!before) throw new Error("The header is not visible.")
  await page.setViewportSize({
    width: 1440,
    height: Math.ceil(before.y + before.height + 20),
  })
  await expect(header).toBeInViewport({ ratio: 1 })
  await header.click()
  await expect(header).toHaveAttribute("aria-expanded", "false")
  await header.click()
  await expect(header).toHaveAttribute("aria-expanded", "true")
  expect((await header.boundingBox())?.y).toBe(before.y)
})

test("a header loses its highlight with the quick view on", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("Space")
  const view = page.getByRole("complementary", { name: "Quick view" })
  await expect(view).toBeVisible()
  const header = page
    .getByRole("button", { name: "To do" })
    .and(page.locator("[aria-expanded]"))
  await header.click({ position: { x: 40, y: 10 } })
  await expect(view).toHaveCount(0)
  await expect(header).toHaveAttribute("data-highlighted")
  await moveToEmptySpot(page)
  await expect(header).not.toHaveAttribute("data-highlighted")
})

test("a task dragged in the calendar keeps its highlight", async ({ page }) => {
  await openBoard(page, rows(4), "Calendar")
  await card(page, "Task 2").hover()
  await page.mouse.down()
  await page.mouse.move(700, 400, { steps: 10 })
  await page.mouse.move(702, 402, { steps: 3 })
  await page.keyboard.press("ArrowDown")
  await expect(marked(page, "Calendar")).toHaveAttribute("aria-label", "Task 2")
  await page.mouse.up()
  await expect(
    page.getByRole("region", { name: "No due date" })
  ).not.toContainText("Task 2")
  await expect(marked(page, "Calendar")).toHaveAttribute("aria-label", "Task 2")
})
