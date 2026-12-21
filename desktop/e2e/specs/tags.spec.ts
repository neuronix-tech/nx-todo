import { expect, test } from "../support/app"

test("picks several tags without closing, and the chip sums them up", async ({
  app,
}) => {
  await app.keyboard.press("c")
  await app.getByRole("button", { name: "Tags" }).click()
  await app.getByRole("option", { name: /sales/ }).click()
  await app.keyboard.type("ops")
  await app.keyboard.press("Enter")
  const options = app.getByRole("option")
  await expect(app.getByRole("option", { name: /^sales/ })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await expect(app.getByRole("option", { name: /^ops/ })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await expect(options.first()).toBeVisible()
  await app.keyboard.press("Escape")
  await expect(app.getByRole("button", { name: "Tags" })).toContainText(
    "2 tags"
  )
})

test("creates a tag with its color and edits it in the settings", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("se07")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Clients")
  await app.getByRole("radio", { name: "sky" }).click()
  await app.keyboard.press("Meta+Enter")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("se08")
  await app.keyboard.press("Enter")
  await app.keyboard.type("clients")
  await app.keyboard.press("Enter")
  const dialog = app.getByRole("dialog", { name: "Edit tag" })
  await expect(dialog.getByRole("radio", { name: "sky" })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await dialog.getByLabel("Name").fill("Customers")
  await dialog.getByRole("radio", { name: "pink" }).click()
  await app.keyboard.press("Meta+Enter")
  await expect(dialog).toHaveCount(0)
  await app.keyboard.press("Meta+6")
  await expect(
    app.getByRole("button", { name: "Edit Customers" })
  ).toBeVisible()
})
