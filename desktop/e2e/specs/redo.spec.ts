import { card, expect } from "../support/app"
import { openBoard, readTasks, rows, test } from "../support/rows"

import type { Page } from "@playwright/test"

async function statusOf(page: Page, id: string) {
  const tasks = await readTasks(page)
  return tasks.find((task) => task.id === id)?.statusId
}

async function setStatus(page: Page, title: string, status: string) {
  await card(page, title).hover()
  await page.keyboard.press("s")
  await page.keyboard.type(status)
  await page.keyboard.press("Enter")
}

test("redoes undone changes step by step", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await setStatus(page, "Task 1", "done")
  await setStatus(page, "Task 2", "waiting")
  await expect.poll(() => statusOf(page, "task-2")).toBe("waiting")

  await page.keyboard.press("Meta+z")
  await page.keyboard.press("Meta+z")
  await expect.poll(() => statusOf(page, "task-1")).toBe("todo")
  await expect.poll(() => statusOf(page, "task-2")).toBe("todo")

  await page.keyboard.press("Meta+Shift+z")
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await expect.poll(() => statusOf(page, "task-2")).toBe("todo")
  await page.keyboard.press("Meta+Shift+z")
  await expect.poll(() => statusOf(page, "task-2")).toBe("waiting")

  await page.keyboard.press("Meta+z")
  await expect.poll(() => statusOf(page, "task-2")).toBe("todo")
})

test("a new change clears what can be redone", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await setStatus(page, "Task 1", "done")
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await page.keyboard.press("Meta+z")
  await expect.poll(() => statusOf(page, "task-1")).toBe("todo")
  await setStatus(page, "Task 3", "waiting")
  await expect.poll(() => statusOf(page, "task-3")).toBe("waiting")

  await page.keyboard.press("Meta+Shift+z")
  await page.waitForTimeout(300)
  expect(await statusOf(page, "task-1")).toBe("todo")
})

test("redoes a deletion", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("Backspace")
  await page.keyboard.press("Meta+Enter")
  await expect(card(page, "Task 2")).toHaveCount(0)
  await page.keyboard.press("Meta+z")
  await expect(card(page, "Task 2")).toBeVisible()
  await page.keyboard.press("Meta+Shift+z")
  await expect(card(page, "Task 2")).toHaveCount(0)
})

test("the selection bar has its own menu of actions", async ({ page }) => {
  await openBoard(page, rows(6), "List")
  await card(page, "Task 1").hover()
  for (const key of ["x", "Shift+ArrowDown"]) await page.keyboard.press(key)
  const bar = page.getByRole("toolbar", { name: "Selected tasks" })
  await bar.getByRole("button", { name: "Actions" }).click()
  await expect(page.getByRole("dialog", { name: /search/i })).toHaveCount(0)
  await page.getByRole("menuitem", { name: "Priority" }).click()
  await page.getByRole("option", { name: "High" }).click()
  await expect
    .poll(async () => {
      const tasks = await readTasks(page)
      return tasks
        .filter(({ priority }) => priority === "high")
        .map(({ id }) => id)
    })
    .toEqual(["task-1", "task-2"])
})
