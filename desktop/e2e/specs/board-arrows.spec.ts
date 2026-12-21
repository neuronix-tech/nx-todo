import type { Page } from "@playwright/test"

import { column, expect } from "../support/app"
import { openBoard, rows, test } from "../support/rows"

function task(page: Page, title: string) {
  return page.getByRole("button", { name: title, exact: true })
}

function highlighted(page: Page) {
  return page.locator("[data-task-id][data-highlighted]")
}

async function middleOf(page: Page, title: string) {
  const box = await task(page, title).boundingBox()
  if (!box) throw new Error(`${title} is not visible.`)
  return box.y + box.height / 2
}

test("the arrows move to the task beside it, wherever each column is scrolled", async ({
  page,
}) => {
  const todo = rows(30, { statusId: "todo" })
  const started = rows(30, { statusId: "in-progress" }).map((task, index) => ({
    ...task,
    id: `started-${index + 1}`,
    title: `Started ${index + 1}`,
  }))
  await openBoard(page, [...todo, ...started], "Board")
  await column(page, "In progress")
    .locator(".overflow-y-auto")
    .evaluate((scroller) => {
      scroller.scrollTop = 1000
    })
  await page.waitForTimeout(100)
  await task(page, "Task 3").hover()
  const level = await middleOf(page, "Task 3")

  await page.keyboard.press("ArrowRight")
  const beside = highlighted(page)
  await expect(beside).toHaveCount(1)
  const box = await beside.boundingBox()
  if (!box) throw new Error("No task is highlighted.")
  expect(box.y).toBeLessThanOrEqual(level)
  expect(box.y + box.height).toBeGreaterThanOrEqual(level)
  await expect(beside).not.toHaveAttribute("aria-label", "Started 3")

  await page.keyboard.press("ArrowLeft")
  await expect(highlighted(page)).toHaveAttribute("aria-label", "Task 3")
})
