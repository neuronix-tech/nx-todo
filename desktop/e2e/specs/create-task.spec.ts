import type { Page } from "@playwright/test"

import type { Task } from "@/types/bindings/tasks"

import { card, column, dropImage, expect, test } from "../support/app"

type CreatedTask = Task & { description: string }

const TITLE = "Task title"

function title(app: Page) {
  return app.getByPlaceholder(TITLE)
}

function description(app: Page) {
  return app.getByRole("dialog").getByRole("textbox", { name: "Description" })
}

async function readCreated(app: Page, name: string) {
  const tasks = await app.evaluate<CreatedTask[]>("window.board.tasks")
  return tasks.find((task) => task.title === name)
}

test("creates a task with a description written in markdown", async ({
  app,
}) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Plan the launch")
  await app.keyboard.press("Enter")
  await expect(description(app)).toBeFocused()
  await app.keyboard.type("Check the **budget**")
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  await expect(column(app, "To do")).toContainText("Plan the launch")
  expect((await readCreated(app, "Plan the launch"))?.description).toBe(
    "Check the **budget**"
  )
})

test("starts another task and keeps the properties", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("First of many")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Some detail")
  await app.getByRole("button", { name: "Priority" }).click()
  await app.getByRole("option", { name: "High" }).click()
  await app.keyboard.press("Meta+Shift+Enter")
  await expect(app.getByText("Task created.")).toBeVisible()
  await expect(title(app)).toHaveValue("")
  await expect(title(app)).toBeFocused()
  await expect(description(app)).toHaveText("")
  await app.keyboard.type("Second of many")
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  expect((await readCreated(app, "First of many"))?.priority).toBe("high")
  expect((await readCreated(app, "Second of many"))?.priority).toBe("high")
  expect((await readCreated(app, "Second of many"))?.description).toBe("")
})

test("keeps the form open while Create more is on", async ({ app }) => {
  await app.keyboard.press("c")
  await app.getByRole("switch", { name: "Create more" }).click()
  for (const name of ["One", "Two"]) {
    await title(app).fill(name)
    await app.keyboard.press("Meta+Enter")
    await expect(title(app)).toHaveValue("")
  }
  await app.keyboard.press("Escape")
  await expect(card(app, "One")).toBeVisible()
  await expect(card(app, "Two")).toBeVisible()
  await app.keyboard.press("c")
  await expect(app.getByRole("switch", { name: "Create more" })).toBeChecked()
})

test("opens the task created from the message", async ({ app }) => {
  await app.keyboard.press("c")
  await title(app).fill("Open me later")
  await app.keyboard.press("Meta+Shift+Enter")
  await app.getByRole("button", { name: "Open", exact: true }).click()
  await expect(title(app)).toHaveCount(0)
  await expect(app.getByRole("textbox", { name: "Title" })).toHaveText(
    "Open me later"
  )
  await expect(app.getByText("Task created.")).toBeHidden()
})

for (const place of ["the board", "another page"]) {
  test(`opens a task from the message after the form closes on ${place}`, async ({
    app,
  }) => {
    if (place === "another page")
      await app.getByRole("link", { name: "Settings" }).click()
    await app.keyboard.press("c")
    await title(app).fill("Created and closed")
    await app.keyboard.press("Meta+Enter")
    await expect(title(app)).toHaveCount(0)
    await expect(app.getByText("Task created.")).toBeVisible()
    await app.getByRole("button", { name: "Open", exact: true }).click()
    await expect(app.getByRole("textbox", { name: "Title" })).toHaveText(
      "Created and closed"
    )
    await expect(app.getByText("Task created.")).toBeHidden()
  })
}

test("adds an image dropped on the description", async ({ app }) => {
  await app.keyboard.press("c")
  await title(app).fill("With a screenshot")
  await dropImage(app, description(app))
  await expect(
    description(app).getByRole("button", { name: "shot.png" })
  ).toBeVisible()
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  expect((await readCreated(app, "With a screenshot"))?.description).toBe(
    "![shot.png](nx-image:dropped)"
  )
})

test("expands and shrinks the form, and remembers it", async ({ app }) => {
  await app.keyboard.press("c")
  const dialog = app.getByRole("dialog")
  const before = await dialog.boundingBox()
  await app.keyboard.press("Meta+Shift+E")
  await expect(app.getByRole("button", { name: "Shrink form" })).toBeVisible()
  const after = await dialog.boundingBox()
  expect(after?.width).toBeGreaterThan(before?.width ?? 0)
  await app.keyboard.press("Escape")
  await app.reload()
  await app.keyboard.press("c")
  await expect(app.getByRole("button", { name: "Shrink form" })).toBeVisible()
  await app.keyboard.press("Meta+Shift+E")
  await expect(app.getByRole("button", { name: "Expand form" })).toBeVisible()
})

function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

test("picks a due date on the calendar with the keyboard", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Pay the rent")
  await app.getByRole("button", { name: "Due date" }).focus()
  await app.keyboard.press("ArrowDown")
  await expect(app.getByPlaceholder("Choose a day...")).toBeFocused()
  await app.keyboard.press("Tab")
  await app.keyboard.press("ArrowRight")
  await app.keyboard.press("ArrowRight")
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("button", { name: "Due date" })).toBeFocused()
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  const expected = new Date()
  expected.setDate(expected.getDate() + 9)
  expect((await readCreated(app, "Pay the rent"))?.dueDate).toBe(
    dayKey(expected)
  )
})

test("walks from the list into the calendar with the arrows", async ({
  app,
}) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Renew the passport")
  const picker = app.getByRole("button", { name: "Due date" })
  const search = app.getByPlaceholder("Choose a day...")
  await picker.focus()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("End")
  await app.keyboard.press("ArrowDown")
  await expect(app.locator("[data-day][tabindex='0']")).toBeFocused()
  await app.keyboard.press("ArrowRight")
  await app.keyboard.press("Enter")
  await expect(picker).toBeFocused()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("Tab")
  for (let step = 0; step < 6; step += 1) {
    if (await search.evaluate((input) => input === document.activeElement)) {
      break
    }
    await app.keyboard.press("ArrowUp")
  }
  await expect(search).toBeFocused()
  await app.keyboard.press("Escape")
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  const expected = new Date()
  expected.setDate(expected.getDate() + 1)
  expect((await readCreated(app, "Renew the passport"))?.dueDate).toBe(
    dayKey(expected)
  )
})

test("sets an alarm while creating the task", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Call the bank")
  await app.getByRole("button", { name: "Alarm" }).focus()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.type("tomorrow 7am")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("button", { name: "Alarm" })).toContainText(
    "7:00 AM"
  )
  await app.keyboard.press("Meta+Enter")
  await expect(app.getByText("Alarm set.")).toBeVisible()
  const created = await readCreated(app, "Call the bank")
  const alarms = await app.evaluate<{ taskId: string; time: string }[]>(
    "window.board.alarms"
  )
  expect(alarms).toContainEqual(
    expect.objectContaining({ taskId: created?.id, time: "07:00" })
  )
})

test("moves a due date to next month from the quick picker", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  const calendar = app.locator("[data-slot='calendar']")
  await expect(calendar).toBeVisible()
  const isWhole = await calendar.evaluate((element) => {
    const dialog = element.closest("[role='dialog']")?.getBoundingClientRect()
    return element.getBoundingClientRect().right <= (dialog?.right ?? 0) + 1
  })
  expect(isWhole).toBe(true)
  await app.keyboard.type("next month")
  await app.keyboard.press("Enter")
  const today = new Date()
  const expected = dayKey(
    new Date(today.getFullYear(), today.getMonth() + 1, 1)
  )
  await expect
    .poll(() =>
      app.evaluate<string | null>(
        "window.board.tasks.find((task) => task.title.startsWith('Review design')).dueDate"
      )
    )
    .toBe(expected)
})

test("chooses a custom alarm while creating the task", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Water the plants")
  const picker = app.getByRole("button", { name: "Alarm" })
  await picker.focus()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.type("choose")
  await app.keyboard.press("Enter")
  await expect(app.locator("[data-day][tabindex='0']")).toBeFocused()
  await app.keyboard.press("Enter")
  await expect(app.getByLabel("Time")).toBeFocused()
  await app.getByLabel("Time").fill("08:30")
  await app.getByRole("button", { name: "Weekdays" }).click()
  await expect(app.getByLabel("Time")).toBeFocused()
  await app.keyboard.press("Enter")
  await expect(app.getByLabel("Time")).toHaveCount(0)
  await expect(picker).toContainText("8:30 AM")
  await expect(title(app)).toHaveValue("Water the plants")
  await expect(picker).toBeFocused()
  await app.keyboard.press("Meta+Enter")
  await expect(title(app)).toHaveCount(0)
  const created = await readCreated(app, "Water the plants")
  const alarms = await app.evaluate<
    { taskId: string; time: string; repeatDays: number }[]
  >("window.board.alarms")
  expect(alarms).toContainEqual(
    expect.objectContaining({
      taskId: created?.id,
      time: "08:30",
      repeatDays: 62,
    })
  )
})

test("finds next month when it falls on Friday", async ({ app }) => {
  await app.clock.setFixedTime(new Date(2026, 11, 26, 12))
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("next month")
  await expect(app.getByRole("option")).toHaveText(/^Friday/)
  await app.keyboard.press("Enter")
  await expect(card(app, "Review design")).toContainText("Jan 1, 2027")
})

test("prefers next week to a day that is also next month", async ({ app }) => {
  await app.clock.setFixedTime(new Date(2026, 11, 29, 12))
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("next")
  await expect(app.getByRole("option")).toHaveText([/^Next week/, /^Friday/])
  await app.keyboard.press("Enter")
  await expect(card(app, "Review design")).toContainText("Jan 4, 2027")
})
