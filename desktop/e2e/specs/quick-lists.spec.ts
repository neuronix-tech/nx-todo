import { card, expect, test } from "../support/app"

test("shows the tasks of several filters by writing them", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("high to do")
  await expect(app.getByRole("option", { selected: true })).toContainText(
    "High · To do"
  )
  await app.keyboard.press("Enter")
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toBeHidden()
  await expect(
    app.getByRole("button", { name: "Change priority filter" })
  ).toContainText("High")

  await card(app, "Review design").click()
  await expect(app.getByRole("link", { name: "Filtered tasks" })).toBeVisible()
  await app.keyboard.press("Escape")
  await app.keyboard.press("Meta+1")
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("opens the page of one filter", async ({ app }) => {
  await app.mouse.move(0, 0)
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("whatsapp")
  await app.keyboard.press("Enter")
  await expect(card(app, "Send proposal")).toBeVisible()
  await expect(card(app, "Review design")).toBeHidden()
})
