import { card, dragTo, expect, test } from "../support/app"

test("moving tasks in another order never changes the manual one", async ({
  app,
}) => {
  const todo = app
    .getByRole("region", { name: "To do", exact: true })
    .locator("[data-task-id]")
  const sortBy = async (from: string, to: string) => {
    await app.getByRole("button", { name: from, exact: true }).last().click()
    await app.getByRole("menuitemradio", { name: to }).click()
  }
  await expect(todo).toContainText(["Send proposal", "Review design"])

  await sortBy("Manual", "Priority")
  await expect(todo).toContainText(["Review design", "Send proposal"])
  await dragTo(app, card(app, "Review design"), card(app, "Send proposal"))
  await expect(todo).toContainText(["Review design", "Send proposal"])
  await dragTo(app, card(app, "Send proposal"), card(app, "Fix login"))
  await expect(todo).toHaveCount(1)
  await app.keyboard.press("Meta+z")
  await sortBy("Priority", "Manual")
  await expect(todo).toContainText(["Send proposal", "Review design"])
})
