import { card, expect, test } from "../support/app"

test("shows a task as blocked until the other one is done", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("b")
  await app.keyboard.type("fix login")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Escape")
  await expect(card(app, "Review design")).toContainText("Blocked")
  await card(app, "Fix login").hover()
  await app.keyboard.press("s")
  await app.keyboard.type("done")
  await app.keyboard.press("Enter")
  await expect(card(app, "Review design")).not.toContainText("Blocked")
})

test("uses a shortcut as soon as it is changed", async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
  await app.getByRole("button", { name: "Change shortcut: New task" }).click()
  await app.keyboard.press("n")
  await app.getByRole("link", { name: /^Tasks/ }).click()
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder("Task title")).toHaveCount(0)
  await app.keyboard.press("n")
  await expect(app.getByPlaceholder("Task title")).toBeVisible()
})

test("refuses a shortcut that is taken", async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
  await app.getByRole("button", { name: "Change shortcut: Status" }).click()
  await app.keyboard.press("p")
  await expect(
    app.getByText("“Priority” already uses this shortcut. Choose another one.")
  ).toBeVisible()
})

test("warns about a date and stops once the task is done", async ({ app }) => {
  await app.keyboard.press("3")
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("today")
  await app.keyboard.press("Enter")
  const due = card(app, "Review design").locator("[data-due]")
  await expect(due).toHaveText("Today")
  await expect(due).toHaveAttribute("data-due", "today")
  await card(app, "Review design").hover()
  await app.keyboard.press("s")
  await app.keyboard.type("done")
  await app.keyboard.press("Enter")
  await expect(due).toHaveAttribute("data-due", "later")
})
