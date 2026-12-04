import { card, column, dragTo, expect, test } from "../support/app"

test("creates a task from the keyboard", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Call the bank")
  await app.keyboard.press("Tab")
  await app.keyboard.press("Tab")
  await app.keyboard.press("h")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Enter")
  await expect(column(app, "To do")).toContainText("Call the bank")
  await expect(card(app, "Call the bank").getByLabel("High")).toBeVisible()
})

test("drags a task into an empty column", async ({ app }) => {
  await dragTo(app, card(app, "Send proposal"), column(app, "Waiting"))
  await expect(column(app, "Waiting")).toContainText("Send proposal")
})

test("opens every action with a right click", async ({ app }) => {
  await card(app, "Review design").click({ button: "right" })
  await expect(app.getByRole("menuitem")).toHaveCount(8)
  await app.getByRole("menuitem", { name: "Status" }).click()
  await app.getByRole("option", { name: "Done" }).click()
  await expect(column(app, "Done")).toContainText("Review design")
})

test("opens a link from its card without opening the task", async ({ app }) => {
  await card(app, "Send proposal")
    .getByRole("button", { name: /Open WhatsApp/ })
    .click()
  await expect(app.getByRole("dialog")).toHaveCount(0)
  const opened = await app.evaluate("window.board.opened")
  expect(opened).toEqual(["link"])
})

test("keeps shortcuts working right after closing and while a message shows", async ({
  app,
}) => {
  await card(app, "Review design").click()
  await app.keyboard.press("Escape")
  await app.keyboard.press("Backspace")
  await expect(card(app, "Review design")).toHaveCount(0)
  await expect(app.getByText("Task deleted.")).toBeVisible()
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder("What needs to be done?")).toBeFocused()
})

test("creates several tasks in a row without waiting", async ({ app }) => {
  for (const title of ["First idea", "Second idea", "Third idea"]) {
    await app.keyboard.press("c")
    await app.keyboard.type(title, { delay: 15 })
    await app.keyboard.press("Enter")
    await app.waitForTimeout(30)
  }
  for (const title of ["First idea", "Second idea", "Third idea"]) {
    await expect(
      app.getByRole("button", { name: title, exact: true })
    ).toBeVisible()
  }
})
