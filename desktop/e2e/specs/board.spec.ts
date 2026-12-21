import { card, column, dragTo, expect, test } from "../support/app"

test("chooses with Enter and creates with Command Enter", async ({ app }) => {
  const title = app.getByPlaceholder("Task title")
  await app.keyboard.press("c")
  await app.keyboard.type("Call the bank")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Before noon")
  await app.keyboard.press("Tab")
  await app.keyboard.press("Tab")
  await app.keyboard.press("Enter")
  await app.getByRole("option", { name: "High" }).waitFor()
  await app.keyboard.type("high")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("option")).toHaveCount(0)
  await expect(title).toHaveValue("Call the bank")
  await app.keyboard.press("Meta+Enter")
  await expect(title).toHaveCount(0)
  await expect(column(app, "To do")).toContainText("Call the bank")
  await expect(card(app, "Call the bank").getByLabel("High")).toBeVisible()
})

test("drags a task into an empty column", async ({ app }) => {
  await dragTo(app, card(app, "Send proposal"), column(app, "Waiting"))
  await expect(column(app, "Waiting")).toContainText("Send proposal")
})

test("opens every action with a right click", async ({ app }) => {
  await card(app, "Review design").click({ button: "right" })
  await expect(app.getByRole("menuitem")).toHaveCount(10)
  await app.getByRole("menuitem", { name: "Status" }).click()
  await app.getByRole("option", { name: "Done" }).click()
  await app.keyboard.press("3")
  await expect(column(app, "Done")).toContainText("Review design")
})

test("opens a link from its card without opening the task", async ({ app }) => {
  await card(app, "Send proposal")
    .getByRole("button", { name: /Open WhatsApp/ })
    .click()
  await expect(app.getByRole("dialog")).toHaveCount(0)
  const opened = await app.evaluate("window.board.opened")
  expect(opened).toEqual(["link"])
})

test("keeps shortcuts working right after closing and while a message shows", async ({
  app,
}) => {
  await card(app, "Review design").click()
  await app.keyboard.press("Escape")
  await app.keyboard.press("Backspace")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toHaveCount(0)
  await expect(app.getByText("Task deleted.")).toBeVisible()
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder("Task title")).toBeFocused()
})

test("creates several tasks in a row without waiting", async ({ app }) => {
  for (const title of ["First idea", "Second idea", "Third idea"]) {
    await app.keyboard.press("c")
    await app.keyboard.type(title, { delay: 15 })
    await app.keyboard.press("Meta+Enter")
    await app.waitForTimeout(30)
  }
  for (const title of ["First idea", "Second idea", "Third idea"]) {
    await expect(
      app.getByRole("button", { name: title, exact: true })
    ).toBeVisible()
  }
})

for (const layout of ["Board", "List"]) {
  test(`highlights where a task will land in the ${layout.toLowerCase()}`, async ({
    app,
  }) => {
    await app.getByRole("button", { name: layout, exact: true }).click()
    const source = await card(app, "Send proposal").boundingBox()
    const other = await card(app, "Fix login").boundingBox()
    if (!source || !other) throw new Error("The tasks are not visible.")
    const target = app.locator("[data-drop-target]")
    const moveTo = (x: number, y: number) => app.mouse.move(x, y, { steps: 8 })

    await moveTo(source.x + 60, source.y + 12)
    await app.mouse.down()
    await moveTo(source.x + 60, source.y + 24)
    await expect(target).toHaveAttribute("aria-label", "To do")
    await moveTo(other.x + 70, other.y + 14)
    await expect(target).toHaveAttribute("aria-label", "In progress")
    await app.waitForTimeout(300)
    await expect(target).toHaveAttribute("aria-label", "In progress")
    const waiting = await column(app, "Waiting").boundingBox()
    if (!waiting) throw new Error("The status is not visible.")
    await moveTo(waiting.x + 70, waiting.y + 20)
    await expect(target).toHaveAttribute("aria-label", "Waiting")
    await expect(target).toHaveCount(1)
    await app.mouse.up()
    await expect(target).toHaveCount(0)
    await expect(column(app, "Waiting")).toContainText("Send proposal")
  })
}
