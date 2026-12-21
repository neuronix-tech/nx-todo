import { card, expect, test } from "../support/app"

test("nothing changes its colour under the pointer", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("tomorrow")
  await app.keyboard.press("Enter")
  const buttons = [
    app.getByRole("button", { name: "Soon: 1" }),
    app.getByRole("button", { name: "New task in In progress" }),
    app.getByRole("button", { name: "Manual" }),
    app.getByRole("button", { name: /^Search/ }),
  ]
  for (const button of buttons) {
    await app.mouse.move(0, 0)
    const color = await button.evaluate((node) => getComputedStyle(node).color)
    await button.hover()
    await app.waitForTimeout(200)
    await expect(button).toHaveCSS("color", color)
  }
})
