import { card, expect, test } from "../support/app"

test("says what happens to the links of a task before deleting it", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.getByRole("option", { name: /Fix login/ }).click()
  await expect(card(app, "Review design")).toContainText("ENG-1")

  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText("Delete the task “Review design”?")
  await expect(warning).toContainText(
    "The issue will not be deleted from Linear."
  )
  await app.keyboard.press("Enter")
  await expect(warning).toBeHidden()
  await expect(card(app, "Review design")).toBeVisible()

  await app.keyboard.press("Backspace")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
  await app.keyboard.press("Meta+z")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("restore_task")
})

test("asks from the menu, the page and search", async ({ app }) => {
  const warning = app.getByRole("alertdialog")
  await card(app, "Send proposal").click({ button: "right" })
  await app.getByRole("menuitem", { name: /Delete/ }).click()
  await expect(warning).toContainText("It will not be deleted from WhatsApp.")
  await app.keyboard.press("Escape")
  await expect(warning).toBeHidden()

  await card(app, "Send proposal").click()
  await app.getByRole("button", { name: "Link options" }).click()
  await app.getByRole("menuitem", { name: "Remove from task" }).click()
  await expect(warning).toContainText("It will not be deleted from WhatsApp.")
  await app.keyboard.press("Escape")
  await expect(warning).toBeHidden()
  await app.getByRole("button", { name: "Delete task" }).click()
  await app.keyboard.press("Escape")
  await expect(warning).toBeHidden()
  await expect(app.getByRole("button", { name: "Delete task" })).toBeVisible()

  await app.keyboard.press("Meta+k")
  await app.keyboard.type("TA13")
  await app.keyboard.press("Enter")
  await expect(warning).toContainText("Delete the task “Send proposal”?")
  await app.keyboard.press("Meta+Enter")
  await expect(app.getByText("Task deleted.")).toBeVisible()
})

test("asks before disconnecting an app", async ({ app }) => {
  await app.keyboard.press("Meta+5")
  await app.getByRole("switch", { name: "Connect Linear" }).click()
  await expect(app.getByRole("alertdialog")).toContainText(
    "Nothing will be deleted in Linear."
  )
  await app.keyboard.press("Enter")
  await expect(app.getByRole("alertdialog")).toBeHidden()
  await expect(
    app.getByRole("switch", { name: "Connect Linear" })
  ).toBeChecked()
})

test("asks before removing the tasks of an app from search", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("OR09")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: "Everything from Orca" }).waitFor()
  await app.keyboard.press("Enter")
  await expect(app.getByRole("alertdialog")).toContainText(
    "Delete the 2 tasks imported from Orca?"
  )
  await expect(app.getByRole("alertdialog")).toContainText(
    "1 empty project will be deleted too"
  )
})

test("restores a deleted task from search", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  await expect(app.getByRole("alertdialog")).toContainText(
    "You can undo this with ⌘Z."
  )
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("restore deleted")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: /Review design/ }).waitFor()
  await app.keyboard.press("Enter")
  await expect(app.getByText("Task restored.")).toBeVisible()
  await expect(app.getByLabel("Title", { exact: true })).toHaveValue(
    "Review design"
  )
})
