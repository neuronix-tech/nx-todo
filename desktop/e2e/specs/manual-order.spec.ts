import type { Page } from "@playwright/test"

import { card, column, dragTo } from "../support/app"
import { seedTask } from "../support/board"
import { expect, test } from "@playwright/test"
import { openBoard, readTasks } from "../support/rows"

const TASKS = [
  seedTask({ id: "a", title: "Task 1", priority: "high", position: 0 }),
  seedTask({ id: "b", title: "Task 2", position: 1 }),
  seedTask({ id: "c", title: "Task 3", position: 2 }),
  seedTask({ id: "d", title: "Task 4", priority: "high", position: 3 }),
]

async function order(page: Page) {
  const tasks = await readTasks(page)
  return tasks.map(({ id }) => id).join("")
}

async function filterByHigh(page: Page) {
  await page.keyboard.press("f")
  await page.keyboard.type("high")
  await page.keyboard.press("Enter")
  await expect(card(page, "Task 2")).toHaveCount(0)
}

for (const layout of ["Board", "List", "Table"]) {
  test(`a move in a filtered ${layout.toLowerCase()} keeps the hidden tasks in place`, async ({
    page,
  }) => {
    await openBoard(page, TASKS, layout)
    await filterByHigh(page)
    await card(page, "Task 4").hover()
    await page.keyboard.press("Alt+ArrowUp")
    await expect.poll(() => order(page)).toBe("dabc")
    await page.keyboard.press("Alt+ArrowDown")
    await expect.poll(() => order(page)).toBe("adbc")
    await page.keyboard.press("Alt+Shift+ArrowDown")
    await expect.poll(() => order(page)).toBe("abcd")
    await page.keyboard.press("Alt+Shift+ArrowUp")
    await expect.poll(() => order(page)).toBe("dabc")
    await page.keyboard.press("Meta+z")
    await expect.poll(() => order(page)).toBe("abcd")
  })
}

test("the order made in one layout is the order of all of them", async ({
  page,
}) => {
  await openBoard(page, TASKS, "Board")
  await dragTo(
    page,
    card(page, "Task 4"),
    column(page, "To do").locator("header")
  )
  await expect.poll(() => order(page)).toBe("dabc")
  for (const layout of ["List", "Table", "Board"]) {
    await page.getByRole("button", { name: layout, exact: true }).click()
    await expect(page.locator("[data-task-id]")).toContainText([
      "Task 4",
      "Task 1",
      "Task 2",
      "Task 3",
    ])
  }
})

test("changing the status keeps the place, and undo brings it back", async ({
  page,
}) => {
  await openBoard(page, TASKS, "Board")
  await dragTo(page, card(page, "Task 3"), column(page, "Waiting"))
  await expect(column(page, "Waiting")).toContainText("Task 3")
  await dragTo(
    page,
    card(page, "Task 1"),
    column(page, "Waiting").locator("header")
  )
  await expect(column(page, "Waiting").locator("[data-task-id]")).toContainText(
    ["Task 1", "Task 3"]
  )
  expect(await order(page)).toBe("bacd")
  await page.keyboard.press("Meta+z")
  await page.keyboard.press("Meta+z")
  await expect(column(page, "To do").locator("[data-task-id]")).toContainText([
    "Task 1",
    "Task 2",
    "Task 3",
    "Task 4",
  ])
})

test("finished tasks can be ordered too", async ({ page }) => {
  const completedAt = new Date().toISOString()
  const done = TASKS.map((task) => ({ ...task, statusId: "done", completedAt }))
  await openBoard(
    page,
    [...done, seedTask({ id: "x", title: "Task 1 open" })],
    "List"
  )
  await page.keyboard.press("3")
  await card(page, "Task 3").hover()
  await page.keyboard.press("Alt+ArrowUp")
  await expect.poll(() => order(page)).toBe("acbdx")
})

test("the calendar only moves tasks to the ends", async ({ page }) => {
  await openBoard(page, TASKS, "Board")
  await page.getByRole("button", { name: "Calendar", exact: true }).click()
  await card(page, "Task 3").hover()
  await page.keyboard.press("Alt+ArrowUp")
  await expect(
    page.getByText(/Tasks move one place in the board/)
  ).toBeVisible()
  expect(await order(page)).toBe("abcd")
  await page.keyboard.press("Alt+Shift+ArrowUp")
  await expect.poll(() => order(page)).toBe("cabd")
})
