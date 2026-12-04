import { expect, test } from "../support/app"

test("changes the icon of a project with the keyboard", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("PR02")
  await app.keyboard.press("Enter")
  await app.keyboard.type("client")
  await app.keyboard.press("Enter")
  await expect(app.getByPlaceholder(/^Search, or type letters/)).toBeFocused()
  await app.keyboard.type("🦆")
  await app.keyboard.press("Enter")
  const sidebar = app.locator("[data-slot=sidebar-container]")
  await expect(sidebar.getByRole("link", { name: /Client/ })).toContainText(
    "🦆"
  )

  await app.keyboard.press("Meta+2")
  await app.getByRole("button", { name: "Icon of Internal" }).click()
  await app.keyboard.type("IN")
  await app.keyboard.press("Enter")
  await expect(
    app.getByRole("button", { name: "Icon of Internal" })
  ).toContainText("IN")
})
