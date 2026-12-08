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
