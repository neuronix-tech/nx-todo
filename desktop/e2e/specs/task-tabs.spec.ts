import type { Page } from "@playwright/test"

import { card, column, dragTo, expect, test } from "../support/app"

function tab(app: Page, name: string) {
  return app
    .getByRole("group", { name: "Tasks shown" })
    .getByRole("button", { name, exact: true })
}

async function createTask(app: Page, title: string) {
  await app.keyboard.press("c")
  await app.keyboard.type(title)
  await app.keyboard.press("Meta+Enter")
}

test("changes tab with the keys, the pointer and a transaction", async ({
  app,
}) => {
  await expect(tab(app, "Active")).toHaveAttribute("aria-pressed", "true")
  await expect(column(app, "Done")).toHaveCount(0)
  await app.keyboard.press("4")
  await expect(column(app, "Done")).toBeVisible()
  await tab(app, "Backlog").click()
  await expect(app.getByText("Your backlog is empty")).toBeVisible()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("all tasks")
  await app.keyboard.press("Enter")
  await expect(tab(app, "All tasks")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("vi43")
  await app.keyboard.press("Enter")
  await expect(tab(app, "Inactive")).toHaveAttribute("aria-pressed", "true")
  await expect(
    app.getByRole("group", { name: "Tasks shown" }).getByRole("button")
  ).toHaveText(["Active", "Backlog", "Inactive", "All tasks"])
})

test("remembers the tab of each page", async ({ app }) => {
  await app.keyboard.press("4")
  await app.getByRole("link", { name: "Client" }).click()
  await expect(tab(app, "Active")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Meta+1")
  await expect(tab(app, "All tasks")).toHaveAttribute("aria-pressed", "true")
})

test("a task starts in To do, and in Backlog or Inactive from their tabs", async ({
  app,
}) => {
  await createTask(app, "Write docs")
  await expect(column(app, "To do")).toContainText("Write docs")
  await app.keyboard.press("2")
  await createTask(app, "Learn Rust")
  await expect(column(app, "Backlog")).toContainText("Learn Rust")
  await app.keyboard.press("3")
  await expect(app.getByText("You have no inactive tasks")).toBeVisible()
  await createTask(app, "Website main")
  await expect(column(app, "Inactive")).toContainText("Website main")
})

test("drops a task in a status of another tab", async ({ app }) => {
  const source = await card(app, "Send proposal").boundingBox()
  if (!source) throw new Error("The task is not visible.")
  await app.mouse.move(source.x + 60, source.y + 12)
  await app.mouse.down()
  await app.mouse.move(source.x + 80, source.y + 40, { steps: 5 })
  const done = await column(app, "Done").boundingBox()
  if (!done) throw new Error("The status is not visible.")
  await app.mouse.move(done.x + 40, done.y + 40, { steps: 8 })
  await app.mouse.up()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("4")
  await expect(column(app, "Done")).toContainText("Send proposal")
})

test("starts with what is in progress in the list and the table", async ({
  app,
}) => {
  await dragTo(app, card(app, "Review design"), column(app, "In progress"))
  for (const layout of ["List", "Table"]) {
    await app.getByRole("button", { name: layout, exact: true }).click()
    await expect(app.locator("[data-status-id]").first()).toHaveAttribute(
      "aria-label",
      "In progress"
    )
  }
})

test("a collapsed group stays collapsed", async ({ app }) => {
  await app.getByRole("button", { name: "List", exact: true }).click()
  await column(app, "To do")
    .getByRole("button", { name: /^To do/ })
    .click()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.getByRole("button", { name: "Table", exact: true }).click()
  await expect(card(app, "Fix login")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
})

test("each tab keeps its own layout", async ({ app }) => {
  const layout = (name: string) =>
    app.getByRole("button", { name, exact: true })
  await app.keyboard.press("4")
  await layout("Table").click()
  await app.keyboard.press("1")
  await expect(layout("Board")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("4")
  await expect(layout("Table")).toHaveAttribute("aria-pressed", "true")
})

test("a tab with one status has no board", async ({ app }) => {
  const layout = (name: string) =>
    app.getByRole("button", { name, exact: true })
  await app.keyboard.press("2")
  await expect(layout("Board")).toHaveCount(0)
  await expect(layout("List")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Shift+V")
  await expect(layout("Table")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Shift+V")
  await expect(layout("Calendar")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Shift+V")
  await expect(layout("List")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("1")
  await expect(layout("Board")).toHaveAttribute("aria-pressed", "true")
})

test("an inactive task is in its tab, and before the backlog in All tasks", async ({
  app,
}) => {
  await card(app, "Send proposal").hover()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("ta31")
  await app.keyboard.press("Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("2")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("3")
  await expect(tab(app, "Inactive")).toHaveAttribute("aria-pressed", "true")
  await expect(card(app, "Send proposal")).toBeVisible()
  await app.keyboard.press("4")
  await expect(column(app, "Inactive")).toContainText("Send proposal")
  await expect(app.locator("[data-status-id]").first()).toHaveAttribute(
    "aria-label",
    "Inactive"
  )
})
