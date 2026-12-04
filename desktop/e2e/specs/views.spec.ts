import { format } from "date-fns"

import { card, dragTo, expect, test } from "../support/app"

test("changes between the four layouts", async ({ app }) => {
  for (const layout of ["List", "Table", "Calendar", "Board"]) {
    await app.keyboard.press("Shift+V")
    await expect(
      app.getByRole("button", { name: layout, exact: true })
    ).toHaveAttribute("aria-pressed", "true")
  }
})

test("sorts the table and edits a cell", async ({ app }) => {
  await app.getByRole("button", { name: "Table", exact: true }).click()
  await app.getByRole("columnheader").first().getByRole("button").click()
  const first = app.getByRole("row").nth(1)
  await expect(first).toContainText("Fix login")
  await app.getByRole("button", { name: "Priority: Fix login" }).click()
  await app.getByRole("option", { name: "Urgent" }).click()
  await expect(first).toContainText("Urgent")
})

test("schedules a task by dragging it to a day", async ({ app }) => {
  await app.getByRole("button", { name: "Calendar", exact: true }).click()
  const today = app.getByLabel(new Date().toDateString())
  await dragTo(app, card(app, "Review design"), today)
  await expect(today).toContainText("Review design")
  const dueDate = await app.evaluate(
    "window.board.tasks.find((task) => task.id === 'b').dueDate"
  )
  expect(dueDate).toBe(format(new Date(), "yyyy-MM-dd"))
})

test("filters from the keyboard and offers to clear them", async ({ app }) => {
  await app.keyboard.press("f")
  await app.keyboard.type("high")
  await app.keyboard.press("Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("f")
  await app.keyboard.type("in progress")
  await app.keyboard.press("Enter")
  await app.getByRole("button", { name: "Clear filters" }).last().click()
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("shows how many tasks are late and filters them", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("today")
  await app.keyboard.press("Enter")
  const summary = app.getByRole("group", { name: "Due dates" })
  await summary.getByRole("button", { name: "Today: 1" }).click()
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("late")
  await app.keyboard.press("Enter")
  await expect(
    summary.getByRole("button", { name: "Late: 0" })
  ).toHaveAttribute("aria-pressed", "true")
})

test("keeps every key of someone who never waits for a menu to close", async ({
  app,
}) => {
  for (const filter of ["high", "to do"]) {
    await app.keyboard.press("f")
    await app.keyboard.type(filter)
    await app.keyboard.press("Enter")
  }
  await app.keyboard.press("Shift+V")
  await expect(app.getByRole("button", { name: /Clear status/ })).toBeVisible()
  await expect(
    app.getByRole("button", { name: /Clear priority/ })
  ).toBeVisible()
  await expect(
    app.getByRole("button", { name: "List", exact: true })
  ).toHaveAttribute("aria-pressed", "true")
})
