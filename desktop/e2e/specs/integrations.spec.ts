import { card, expect, test } from "../support/app"

test("attaches an item by choosing its app and searching it", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.keyboard.type("linear")
  await app.keyboard.press("Enter")
  await expect(app.getByPlaceholder("Search issues in Linear...")).toBeFocused()
  await app.keyboard.press("Backspace")
  await expect(app.getByPlaceholder(/Choose an app/)).toBeFocused()
  await app.keyboard.type("linear")
  await app.keyboard.press("Enter")
  await app.keyboard.type("login")
  await app.getByRole("option", { name: /Fix login/ }).waitFor()
  await app.keyboard.press("Enter")
  await expect(
    card(app, "Review design").getByRole("button", { name: /ENG-1/ })
  ).toBeVisible()
})

test("finds items that are not assigned to me", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.keyboard.type("invoices")
  await app.getByRole("option", { name: "invoices ENG-9" }).click()
  await expect(card(app, "Review design")).toContainText("ENG-9")
})

test("only offers connected apps, and links are one of them", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await expect(app.getByRole("option", { selected: true })).toHaveText(/^Orca/)
  const options = app.getByRole("option")
  await expect(options).toHaveText([
    /^Orca/,
    /^Linear/,
    /^Link/,
    "Connect another app",
  ])
  await app.keyboard.type("acme.com")
  await app.keyboard.press("Enter")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("attach_link")
})

test("changes and comments an item without leaving the task", async ({
  app,
}) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.getByRole("option", { name: /Fix login/ }).click()
  await card(app, "Review design").click()
  await app.getByRole("button", { name: "Status of ENG-1" }).click()
  await app.getByRole("option", { name: "In Review" }).click()
  await expect(
    app.getByRole("button", { name: "Status of ENG-1" })
  ).toContainText("In Review")
  await app.getByRole("textbox", { name: "Comment on ENG-1" }).fill("Ready")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("article").getByText("Ready")).toBeVisible()
})

test("uses the actions of an app in an automation", async ({ app }) => {
  await app.keyboard.press("Meta+4")
  await app.getByRole("button", { name: "New automation" }).click()
  await app.keyboard.type("Review it")
  await app.getByRole("button", { name: "Step", exact: true }).click()
  await app.keyboard.type("linear status")
  await app.keyboard.press("Enter")
  await app.getByRole("button", { name: "Value", exact: true }).click()
  await app.getByRole("option", { name: "In Review" }).click()
  await app.getByRole("button", { name: "Save" }).click()
  await expect
    .poll(() => app.evaluate("window.board.automation?.definition.actions"))
    .toEqual([
      {
        kind: "changeItem",
        value: { provider: "linear", key: "status", value: "In Review" },
      },
    ])
})

test("saves a Linear key, refuses one Linear rejects and removes it", async ({
  app,
}) => {
  await app.keyboard.press("Meta+5")
  await app
    .getByRole("article")
    .filter({ has: app.getByRole("heading", { name: "Linear" }) })
    .getByRole("button", { name: "Configure" })
    .click()
  const field = app.getByLabel("Linear API key")
  const save = app.getByRole("button", { name: "Save key" })
  await expect(save).toBeDisabled()

  await field.fill("lin_api_wrong")
  await app.keyboard.press("Enter")
  await expect(app.getByText("Linear refused the API key.")).toBeVisible()
  await expect(save).toBeVisible()

  await field.fill("lin_api_good")
  await app.keyboard.press("Enter")
  await expect(app.getByText("Linear API key saved.")).toBeVisible()
  await expect(app.getByText("Linear knows it as Ana.")).toBeVisible()
  await app.getByRole("button", { name: "Remove key" }).click()
  await expect(save).toBeVisible()
})

test("explains each kind of app in the hint of its badge", async ({ app }) => {
  await app.keyboard.press("Meta+5")
  const orca = app.getByRole("article").filter({ hasText: "Orca" })
  await orca.getByText("Items", { exact: true }).hover()
  await expect(app.locator("[data-slot=tooltip-content]")).toContainText(
    "Items: Things to open and work in"
  )
  await app.mouse.move(0, 0)
  await expect(app.locator("[data-slot=tooltip-content]")).toHaveCount(0)
  const calendar = app
    .getByRole("article")
    .filter({ hasText: "Google Calendar" })
  await calendar.getByText("Property", { exact: true }).hover()
  await expect(app.locator("[data-slot=tooltip-content]")).toContainText(
    "Property: A value of the task"
  )
})

test("shows what an app does in the hint of its name", async ({ app }) => {
  await app.keyboard.press("Meta+5")
  await app.getByRole("heading", { name: "Orca", exact: true }).hover()
  await expect(app.locator("[data-slot=tooltip-content]")).toHaveText(
    "Worktrees and their agents."
  )
})
