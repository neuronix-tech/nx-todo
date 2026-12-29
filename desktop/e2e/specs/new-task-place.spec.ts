import { expect, test, type Page } from "@playwright/test"

import { card, column } from "../support/app"
import { installBackend, seedTask } from "../support/board"
import { openBoard, readTasks, rows } from "../support/rows"

const TASKS = [
  seedTask({ id: "u", title: "Task 1", priority: "urgent", position: 0 }),
  seedTask({ id: "m", title: "Task 2", priority: "medium", position: 1 }),
  seedTask({ id: "n", title: "Task 3", position: 2 }),
]

function place(page: Page) {
  return page.getByRole("status").filter({ hasText: "This task will" })
}

async function choose(page: Page, property: string, value: string) {
  await page.getByRole("button", { name: property }).click()
  await page.keyboard.type(value)
  await page.keyboard.press("Enter")
}

test("the form says where the task goes and it lands there", async ({
  page,
}) => {
  await openBoard(page, TASKS, "Board")
  await page.keyboard.press("c")
  await page.keyboard.type("Call the bank")
  await expect(place(page)).toHaveText(
    "This task will go above “Task 3” in To do."
  )
  await choose(page, "Priority", "high")
  await expect(place(page)).toHaveText(
    "This task will go above “Task 2” in To do."
  )
  await page.keyboard.press("Meta+Enter")
  await expect(column(page, "To do").locator("[data-task-id]")).toContainText([
    "Task 1",
    "Call the bank",
    "Task 2",
    "Task 3",
  ])
  await expect(card(page, "Call the bank")).toHaveAttribute("data-highlighted")
})

test("the form follows the status and the priority", async ({ page }) => {
  await openBoard(page, TASKS, "Board")
  await page.keyboard.press("c")
  await choose(page, "Priority", "urgent")
  await expect(place(page)).toHaveText("This task will be first in To do.")
  await choose(page, "Status", "waiting")
  await expect(place(page)).toHaveText("This task will be first in Waiting.")
})

test("a new task out of sight does not scroll the list and can be moved", async ({
  page,
}) => {
  const urgent = rows(60, { priority: "urgent" })
  await openBoard(page, urgent, "List")
  await page.keyboard.press("c")
  await page.keyboard.type("Water the plants")
  await expect(place(page)).toHaveText("This task will be last in To do.")
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByRole("dialog", { name: "New task" })).toBeHidden()
  await page.waitForTimeout(300)
  await expect(card(page, "Task 1").first()).toBeInViewport({ ratio: 1 })
  await page.keyboard.press("Alt+Shift+ArrowUp")
  await expect
    .poll(async () => (await readTasks(page))[0]?.title)
    .toBe("Water the plants")
})

for (const { name, path, key, size } of [
  { name: "dialog", path: "/", key: "c", size: { width: 900, height: 700 } },
  {
    name: "quick capture",
    path: "/capture",
    key: null,
    size: { width: 640, height: 700 },
  },
]) {
  test(`a long title does not push the buttons away in the ${name}`, async ({
    page,
  }) => {
    const title = "A very long title that never fits in one line ".repeat(4)
    await page.setViewportSize(size)
    await page.addInitScript(installBackend, [
      seedTask({ id: "u", title: "Task 1", priority: "urgent", position: 0 }),
      seedTask({ id: "n", title, position: 1 }),
    ])
    await page.goto(path)
    if (key) {
      await expect(card(page, "Task 1")).toBeVisible()
      await page.keyboard.press(key)
    }
    await expect(place(page)).toContainText("above “A very long title")
    await expect(place(page)).toContainText("in To do.")
    for (const button of [/Create task/, /^Close/]) {
      await expect(
        page.getByRole("button", { name: button }).first()
      ).toBeInViewport({ ratio: 1 })
    }
  })
}

test("a long status name stays clear of the buttons", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 700 })
  await page.addInitScript(installBackend, [
    seedTask({ title: "A long title that is shortened to fit in the form" }),
  ])
  await page.addInitScript(() => {
    const name = "Waiting for the client to review and approve"
    const input = { name, color: "zinc", category: "open" }
    void window.__TAURI_INTERNALS__.invoke("update_status", {
      id: "todo",
      input,
    })
  })
  await page.goto("/capture")
  const status = place(page).getByText("Waiting for the client")
  await expect(status).toBeVisible()
  const text = await status.boundingBox()
  const toggle = await page.getByText("Create more").boundingBox()
  expect((text?.x ?? 0) + (text?.width ?? 0)).toBeLessThan(toggle?.x ?? 0)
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
