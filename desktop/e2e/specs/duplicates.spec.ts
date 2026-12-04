import { card, expect, test } from "../support/app"

test("merges two tasks with the keyboard", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("m")
  await app.keyboard.type("send proposal")
  await app.keyboard.press("Enter")
  const warning = app.getByRole("alertdialog")
  await expect(warning).toContainText(
    "Merge “Send proposal” into “Review design”?"
  )
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await expect(card(app, "Review design")).toContainText("+52 81")
  await app.keyboard.press("Meta+z")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("undo_merge")
})

test("moves a source to another task", async ({ app }) => {
  await card(app, "Send proposal").click()
  await app.getByRole("button", { name: "Link options" }).click()
  await app.getByRole("menuitem", { name: "Move to another task" }).click()
  await app.keyboard.type("fix login")
  await app.keyboard.press("Enter")
  await expect(app.getByText("Moved to another task.")).toBeVisible()
  await app.keyboard.press("Escape")
  await expect(card(app, "Fix login")).toContainText("+52 81")
})

test("asks about two tasks that may be the same", async ({ app }) => {
  await card(app, "Review design").click()
  const found = app.getByRole("list", { name: "Possible duplicates" })
  await expect(found).toContainText("This may be a duplicate of NX-3 Fix login")
  await found.getByRole("button", { name: "Not a duplicate" }).click()
  await expect(found).toBeHidden()
  await app.keyboard.press("Meta+5")
  await expect(
    app.getByRole("switch", { name: "Merge tasks with the same issue" })
  ).toBeChecked()
})
