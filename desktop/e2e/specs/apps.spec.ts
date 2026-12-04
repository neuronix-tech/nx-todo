import { card, expect, test } from "../support/app"

test("assigns a task to an app and takes it away", async ({ app }) => {
  await app.getByRole("link", { name: /No app/ }).click()
  await expect(card(app, "Review design")).toBeVisible()
  await card(app, "Review design").click()
  await app.getByLabel("Apps", { exact: true }).click()
  await app.keyboard.type("linear")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: /Fix login/ }).waitFor()
  await app.keyboard.press("Enter")
  await expect(app.getByLabel("Apps", { exact: true })).toContainText("Linear")
  await app.keyboard.press("Escape")
  await expect(card(app, "Review design")).toBeHidden()
  await app.getByRole("link", { name: /^Linear/ }).click()
  await expect(card(app, "Review design")).toBeVisible()

  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.keyboard.type("remove eng")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("alertdialog")).toContainText(
    "will not be deleted from Linear"
  )
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toBeHidden()
})

test("creates a task with a worktree", async ({ app }) => {
  await app.keyboard.press("c")
  await app.keyboard.type("Plan launch")
  await app.getByLabel("Apps", { exact: true }).click()
  await app.keyboard.type("orca")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: "New worktree in Website" }).waitFor()
  await app.keyboard.press("Enter")
  await expect(app.getByLabel("Apps", { exact: true })).toContainText(
    "New worktree in Website"
  )
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Plan launch")).toBeVisible()
  await expect(app.getByText("Worktree created.")).toBeVisible()
})

test("keeps the colour of an icon while it is chosen", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  const option = app.getByRole("option", { name: /^Orca/ })
  const icon = option.locator("svg").first()
  await expect(option).toHaveAttribute("aria-selected", "true")
  const chosen = await icon.evaluate((svg) => getComputedStyle(svg).color)
  await app.keyboard.press("ArrowDown")
  await expect(option).toHaveAttribute("aria-selected", "false")
  await expect(icon).toHaveCSS("color", chosen)
})
