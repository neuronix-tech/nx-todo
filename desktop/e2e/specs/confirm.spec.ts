import { card, expect, test } from "../support/app"

test("needs a Linear key to delete a task with an open issue", async ({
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
  await expect(warning).toContainText("It is still Todo in Linear.")
  const confirm = warning.getByRole("button", { name: /Delete task/ })
  await expect(confirm).toBeDisabled()
  await app.keyboard.press("Meta+Enter")
  await expect(warning).toBeVisible()
  await app.keyboard.press("Enter")
  await expect(warning).toBeHidden()

  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  await warning.getByRole("button", { name: "Add key: ENG-1" }).click()
  await expect(warning).toBeHidden()
  await expect(app.getByText("Deleting issues")).toBeVisible()
  await app.getByLabel("Linear API key").fill("lin_api_good")
  await app.keyboard.press("Enter")
  await expect(app.getByText("Linear API key saved.")).toBeVisible()
  await app.keyboard.press("Meta+1")

  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  await expect(warning).toContainText("Linear deletes the issue")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
})

test("deletes the task and its worktree with one press", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Orca/ }).click()
  await app.keyboard.type("login")
  await app.getByRole("option", { name: /login/ }).click()

  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText(
    "Orca deletes the worktree. Its branch login stays."
  )
  await expect(warning).toContainText("brings back only the task")
  await expect(
    warning.getByRole("button", { name: /Delete all ⌘↵/ })
  ).toBeVisible()
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
  await app.keyboard.press("Meta+z")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("restore_tasks")
})

test("deletes one item from the question and keeps the task", async ({
  app,
}) => {
  await card(app, "Send proposal").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Orca/ }).click()
  await app.keyboard.type("login")
  await app.getByRole("option", { name: /login/ }).click()

  await card(app, "Send proposal").hover()
  await app.keyboard.press("Backspace")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText("Only the link is removed.")
  await expect(
    warning.getByRole("button", { name: /Delete all/ })
  ).toBeVisible()
  await warning.getByRole("button", { name: "Delete worktree: login" }).focus()
  await app.keyboard.press("Enter")
  await expect(warning).toBeVisible()
  await expect(warning).not.toContainText("Orca deletes the worktree")
  await expect(
    warning.getByRole("button", { name: /Delete task/ })
  ).toBeVisible()
  await expect(card(app, "Send proposal")).toBeVisible()
  await expect(warning.getByRole("button", { name: "Cancel" })).toBeFocused()
  await expect(card(app, "Send proposal")).not.toContainText("login")

  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
})

test("removes an item nx-todo can't close and then deletes the task", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.keyboard.type("Kept by the team")
  await app.getByRole("option", { name: /Kept by the team/ }).click()

  await card(app, "Review design").hover()
  await app.keyboard.press("Backspace")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText("Ana opened it")
  const confirm = warning.getByRole("button", { name: /Delete task/ })
  await expect(confirm).toBeDisabled()
  await warning.getByRole("button", { name: "Remove: ENG-9" }).click()
  await expect(warning).not.toContainText("Ana opened it")
  await expect(confirm).toBeEnabled()
  await expect(warning.getByRole("button", { name: "Cancel" })).toBeFocused()
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
})

test("asks from the menu, the page and search", async ({ app }) => {
  const warning = app.getByRole("alertdialog")
  await card(app, "Send proposal").click({ button: "right" })
  await app.getByRole("menuitem", { name: /Delete/ }).click()
  await expect(warning).toContainText("You can undo this with")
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

test("deletes from search with keys pressed before the check ends", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("TA13")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Send proposal")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("delete_tasks")
})

test("deletes a project from search", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("PR06")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Client")
  await app.keyboard.press("Enter")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText("Delete the project “Client”?")
  await expect(warning).toContainText("Its tasks won't be deleted.")
  await app.keyboard.press("Meta+Enter")
  await expect(warning).toBeHidden()
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("delete_project")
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
