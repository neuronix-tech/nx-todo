import { expect, test, type Page } from "@playwright/test"

import { card, column } from "../support/app"
import { seedTask } from "../support/board"
import { openBoard, readTasks, rows } from "../support/rows"

const TASKS = [
  seedTask({ id: "u", title: "Task 1", priority: "urgent", position: 0 }),
  seedTask({ id: "m", title: "Task 2", priority: "medium", position: 1 }),
  seedTask({ id: "n", title: "Task 3", position: 2 }),
]

async function choose(page: Page, property: string, value: string) {
  await page.getByRole("button", { name: property }).click()
  await page.keyboard.type(value)
  await page.keyboard.press("Enter")
}

test("a new task lands by its priority", async ({ page }) => {
  await openBoard(page, TASKS, "Board")
  await page.keyboard.press("c")
  await page.keyboard.type("Call the bank")
  await choose(page, "Priority", "high")
  await page.keyboard.press("Meta+Enter")
  await expect(column(page, "To do").locator("[data-task-id]")).toContainText([
    "Task 1",
    "Call the bank",
    "Task 2",
    "Task 3",
  ])
  await expect(card(page, "Call the bank")).toHaveAttribute("data-highlighted")
})

test("a new task out of sight does not scroll the list and can be moved", async ({
  page,
}) => {
  const urgent = rows(60, { priority: "urgent" })
  await openBoard(page, urgent, "List")
  await page.keyboard.press("c")
  await page.keyboard.type("Water the plants")
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByRole("dialog", { name: "New task" })).toBeHidden()
  await page.waitForTimeout(300)
  await expect(card(page, "Task 1").first()).toBeInViewport({ ratio: 1 })
  await page.keyboard.press("Alt+Shift+ArrowUp")
  await expect
    .poll(async () => (await readTasks(page))[0]?.title)
    .toBe("Water the plants")
})

test("a highlighted task that changes status does not scroll the board", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 700 })
  await openBoard(page, rows(3), "Board")
  await page.keyboard.press("ArrowDown")
  const before = await column(page, "To do").boundingBox()
  await page.keyboard.press("s")
  await page.keyboard.type("waiting")
  await page.keyboard.press("Enter")
  await expect(
    column(page, "Waiting").locator("[data-task-id]").first()
  ).toBeAttached()
  await page.waitForTimeout(300)
  expect(await column(page, "To do").boundingBox()).toEqual(before)
})

test("a task created in another page does not scroll the list when it opens", async ({
  page,
}) => {
  await openBoard(page, rows(60, { priority: "urgent" }), "List")
  await page.getByRole("link", { name: "Settings" }).click()
  await page.keyboard.press("c")
  await page.keyboard.type("Water the plants")
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByRole("dialog", { name: "New task" })).toBeHidden()
  await page.keyboard.press("Meta+1")
  await page.waitForTimeout(300)
  await expect(card(page, "Task 1").first()).toBeInViewport({ ratio: 1 })
})
