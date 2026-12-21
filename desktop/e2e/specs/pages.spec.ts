import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"

function crumbs(app: Page) {
  return app.getByRole("navigation", { name: "breadcrumb" }).last()
}

function page(app: Page, name: string) {
  return app.getByRole("region", { name, exact: true }).first()
}

const PAGES = ["Projects", "Views", "Automations", "Integrations", "Settings"]

test("every page has its own search", async ({ app }) => {
  const sidebar = app.locator("[data-slot=sidebar-container]")
  for (const name of ["Tasks", "In progress", "Late", "Client", ...PAGES]) {
    await sidebar.getByRole("link", { name }).last().click()
    await expect(page(app, name)).toBeVisible()
    await app.keyboard.press("Meta+f")
    await expect(
      page(app, name).getByPlaceholder(/^Search .+\.\.\.$/)
    ).toBeFocused()
  }
})

test("goes to every main page from the keyboard", async ({ app }) => {
  for (const [index, name] of ["Tasks", ...PAGES].entries()) {
    await app.keyboard.press(`Meta+${index + 1}`)
    await expect(page(app, name)).toBeVisible()
  }
})

test("searches inside the page and clears with Escape", async ({ app }) => {
  await app.keyboard.press("Meta+f")
  await app.keyboard.type("design")
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("Escape")
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("every page keeps its own layout, filters and order", async ({ app }) => {
  const layout = (name: string) =>
    app.getByRole("button", { name, exact: true })
  const chip = app.getByRole("button", { name: "Change status filter" })
  const sidebar = app.locator("[data-slot=sidebar-container]")
  await app.keyboard.press("f")
  await app.keyboard.type("in progress")
  await app.keyboard.press("Enter")
  await expect(layout("Board")).toHaveCount(0)
  await expect(layout("List")).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Shift+V")
  await expect(layout("Table")).toHaveAttribute("aria-pressed", "true")

  await sidebar.getByRole("link", { name: /^High/ }).click()
  await expect(layout("Board")).toHaveAttribute("aria-pressed", "true")
  await expect(chip).toHaveCount(0)
  await layout("Table").click()
  await app
    .getByRole("button", { name: "Priority", exact: true })
    .last()
    .click()

  await app.waitForTimeout(100)
  await app.reload()
  await expect(layout("Table")).toHaveAttribute("aria-pressed", "true")
  await expect(
    app.getByRole("columnheader", { name: "Priority" })
  ).toHaveAttribute("aria-sort", "ascending")
  await app.keyboard.press("Meta+1")
  await expect(layout("Table")).toHaveAttribute("aria-pressed", "true")
  await expect(chip).toContainText("In progress")
})

test("going to a page from search keeps its filters", async ({ app }) => {
  const sidebar = app.locator("[data-slot=sidebar-container]")
  await sidebar.getByRole("link", { name: /^High/ }).click()
  await app.keyboard.press("f")
  await expect(app.getByPlaceholder("Filter by...")).toBeFocused()
  await app.keyboard.type("to do")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+1")
  await app.mouse.move(0, 0)
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("high")
  await app.getByRole("option", { name: /^High 1 task/ }).click()
  await expect(
    app.getByRole("button", { name: "Change status filter" })
  ).toContainText("To do")
})

test("chooses several filters with the mouse and edits them", async ({
  app,
}) => {
  await app.getByRole("button", { name: /^Filter/ }).click()
  await app.getByRole("option", { name: /^To do/ }).click()
  await app.getByRole("option", { name: /^In progress/ }).click()
  await app.keyboard.press("Escape")
  const chip = app.getByRole("button", { name: "Change status filter" })
  await expect(chip).toContainText("To do, In progress")
  await chip.click()
  await expect(app.getByRole("option", { name: /^High/ })).toHaveCount(0)
})

test("a page of the sidebar shows its tasks and creates them there", async ({
  app,
}) => {
  const sidebar = app.locator("[data-slot=sidebar-container]")
  await sidebar.getByRole("link", { name: /^In progress/ }).click()
  await expect(card(app, "Fix login")).toBeVisible()
  await expect(card(app, "Review design")).toHaveCount(0)
  await app.keyboard.press("c")
  await app.keyboard.type("Write docs")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Write docs")).toBeVisible()
  await app.keyboard.press("f")
  await expect(app.getByRole("option", { name: /^In progress/ })).toHaveCount(0)
})

test("goes back and forward from the window bar", async ({ app }) => {
  const back = app.getByRole("button", { name: "Go back" })
  const forward = app.getByRole("button", { name: "Go forward" })
  await expect(back).toHaveAttribute("aria-disabled", "true")
  await app.keyboard.press("Meta+2")
  await back.click()
  await expect(page(app, "Tasks")).toBeVisible()
  await expect(back).toHaveAttribute("aria-disabled", "true")
  await forward.click()
  await expect(page(app, "Projects")).toBeVisible()
  await expect(forward).toHaveAttribute("aria-disabled", "true")
})

test("shows a project on its own page and creates tasks in it", async ({
  app,
}) => {
  await app.keyboard.press("Meta+2")
  await page(app, "Projects").getByRole("link", { name: "Client" }).waitFor()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("Enter")
  await expect(crumbs(app)).toHaveText("ProjectsClient")
  await app.keyboard.press("c")
  await app.keyboard.type("Draft contract")
  await app.keyboard.press("Meta+Enter")
  await card(app, "Draft contract").click()
  await expect(crumbs(app)).toHaveText("ProjectsClientNX-4")
  await app.keyboard.press("Escape")
  await expect(crumbs(app)).toHaveText("ProjectsClient")
  await app.keyboard.press("Escape")
  await expect(page(app, "Projects")).toBeVisible()
})

test("returns to where the board was after a task", async ({ app }) => {
  await app.setViewportSize({ width: 900, height: 600 })
  const board = app.locator("[data-task-id]").first()
  await card(app, "Fix login").click()
  await expect(app.getByRole("textbox", { name: "Title" })).toHaveValue(
    "Fix login"
  )
  await app.goBack()
  await expect(app.getByRole("textbox", { name: "Title" })).toHaveCount(0)
  await expect(board).toBeVisible()
  await app.goForward()
  await expect(app.getByRole("textbox", { name: "Title" })).toBeVisible()
})

test("keeps the filters of each page apart", async ({ app }) => {
  await app.keyboard.press("f")
  await app.keyboard.type("high")
  await app.keyboard.press("Enter")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("Meta+2")
  await page(app, "Projects").getByRole("link", { name: "Client" }).click()
  await expect(app.getByRole("button", { name: "Clear filters" })).toHaveCount(
    0
  )
  await app.keyboard.press("Meta+1")
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
})

test("saves a view as a page and keeps later changes apart", async ({
  app,
}) => {
  await app.keyboard.press("f")
  await app.keyboard.type("high")
  await app.keyboard.press("Enter")
  await app.getByRole("button", { name: "Save view" }).click()
  await app.keyboard.type("Important")
  await app.keyboard.press("Enter")
  await expect(crumbs(app)).toHaveText("ViewsImportant")
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("f")
  await app.keyboard.type("to do")
  await app.keyboard.press("Enter")
  await app.getByRole("button", { name: "Save changes" }).click()
  await expect(app.getByRole("button", { name: "Save changes" })).toHaveCount(0)
  await app.keyboard.press("Meta+1")
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("edits an automation on its own page", async ({ app }) => {
  await app.keyboard.press("Meta+4")
  await app.getByRole("button", { name: "New automation" }).click()
  await expect(crumbs(app)).toHaveText("AutomationsNew automation")
  await expect(app.getByRole("textbox", { name: "Name" })).toBeFocused()
})

test("goes back and forward with ⌘ and the arrows", async ({ app }) => {
  await app.keyboard.press("Meta+2")
  await expect(app).toHaveURL(/projects/)
  await app.keyboard.press("Meta+ArrowLeft")
  await expect(app).not.toHaveURL(/projects/)
  await app.keyboard.press("Meta+ArrowRight")
  await expect(app).toHaveURL(/projects/)
  await app.getByRole("button", { name: "Go back" }).hover()
  await expect(app.locator("[data-slot=tooltip-content]")).toContainText(
    "Go back"
  )
  await expect(app.locator("[data-slot=tooltip-content]")).toContainText("←")
})

test("⌘ and the arrows move the cursor while typing", async ({ app }) => {
  await app.keyboard.press("Meta+2")
  await app.keyboard.press("Meta+f")
  await app.keyboard.type("abc")
  await app.keyboard.press("Meta+ArrowLeft")
  await expect(app).toHaveURL(/projects/)
})
