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

test("finds existing work to attach and accepts a pasted link", async ({
  app,
}) => {
  await card(app, "Review design").click()
  await app.getByRole("button", { name: /Attach link/ }).click()
  await app.keyboard.type("login")
  await app.getByRole("option", { name: /Login worktree/ }).click()
  await expect(app.getByPlaceholder(/Paste a link/)).toHaveCount(0)
  await app.keyboard.press("a")
  await app.keyboard.type("acme.com")
  await app.keyboard.press("Enter")
  const commands = await app.evaluate("window.board.commands")
  expect(commands).toEqual(
    expect.arrayContaining(["attach_item", "attach_link"])
  )
})

test("uses a shortcut as soon as it is changed", async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
  await app.getByRole("button", { name: "Change shortcut: New task" }).click()
  await app.keyboard.press("n")
  await app.getByRole("button", { name: /^All tasks/ }).click()
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder("What needs to be done?")).toHaveCount(0)
  await app.keyboard.press("n")
  await expect(app.getByPlaceholder("What needs to be done?")).toBeVisible()
})

test("refuses a shortcut that is taken", async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
  await app.getByRole("button", { name: "Change shortcut: Status" }).click()
  await app.keyboard.press("p")
  await expect(
    app.getByText("“Priority” already uses that shortcut.")
  ).toBeVisible()
})

test("warns about a date and stops once the task is done", async ({ app }) => {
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
