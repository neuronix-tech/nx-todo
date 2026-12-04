import { card, expect, test } from "../support/app"

test("connecting adds nothing until it is reviewed", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  const page = app.getByRole("region", { name: "GitHub" })
  await expect(page.getByText("2 pull requests: 2 in To do")).toBeVisible()
  await expect(page.getByText("2 in Draft")).toBeVisible()
  expect(await app.evaluate("window.board.commands")).not.toContain(
    "import_items"
  )

  const choice = page.getByRole("checkbox", { name: "Fix totals" })
  await choice.focus()
  await app.keyboard.press("Enter")
  await expect(choice).not.toBeChecked()
  await app.keyboard.press("ArrowUp")
  await expect(page.getByRole("checkbox", { name: "Add export" })).toBeFocused()
  await app.keyboard.press("Meta+Enter")
  await expect(page.getByRole("checkbox", { name: "Add export" })).toBeHidden()
  await expect(choice).toBeVisible()

  await app.keyboard.press("Meta+1")
  await expect(card(app, "Add export")).toBeVisible()
  await expect(card(app, "Fix totals")).toBeHidden()
})

test("adds everything new from search", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("connect github")
  await app.keyboard.press("Enter")
  await expect(app.getByText("2 pull requests: 2 in To do")).toBeVisible()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("GH03")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+1")
  await expect(card(app, "Add export")).toBeVisible()
  await expect(card(app, "Fix totals")).toBeVisible()
})
