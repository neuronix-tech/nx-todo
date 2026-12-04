import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"

function crumbs(app: Page) {
  return app.getByRole("navigation", { name: "breadcrumb" }).last()
}

function page(app: Page, name: string) {
  return app.getByRole("region", { name, exact: true })
}

const PAGES = [
  "Tasks",
  "Due",
  "Projects",
  "Views",
  "Automations",
  "Integrations",
  "Settings",
]

test("the sidebar only has pages, and each has its own search", async ({
  app,
}) => {
  const sidebar = app.locator("[data-slot=sidebar-container]")
  await expect(sidebar.getByText("Urgent")).toHaveCount(0)
  for (const [index, name] of PAGES.entries()) {
    await sidebar.getByRole("link", { name: new RegExp(`^${name}`) }).click()
    await expect(page(app, name)).toBeVisible()
    await app.keyboard.press("/")
    await expect(
      page(app, name).getByPlaceholder(/^Search .+\.\.\.$/)
    ).toBeFocused()
    await app.keyboard.press("Escape")
    await app.keyboard.press(`Meta+${index + 1}`)
    await expect(page(app, name)).toBeVisible()
  }
})

test("searches inside the page and clears with Escape", async ({ app }) => {
  await app.keyboard.press("/")
  await app.keyboard.type("design")
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await app.keyboard.press("Escape")
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("never changes the layout when filtering or changing page", async ({
  app,
}) => {
  const board = app.getByRole("button", { name: "Board", exact: true })
  await app.keyboard.press("f")
  await app.keyboard.type("in progress")
  await app.keyboard.press("Enter")
  await expect(board).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.type("vivid")
  await expect(board).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Shift+V")
  const list = app.getByRole("button", { name: "List", exact: true })
  await expect(list).toHaveAttribute("aria-pressed", "true")
  await app.keyboard.press("Meta+3")
  await page(app, "Projects").getByRole("link", { name: "Client" }).click()
  await expect(list).toHaveAttribute("aria-pressed", "true")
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

test("groups what is due in its own page", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("today")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+2")
  await expect(app.getByRole("region", { name: "Today" })).toContainText(
    "Review design"
  )
  await card(app, "Review design").click()
  await expect(crumbs(app)).toHaveText("DueNX-2")
  await app.keyboard.press("Escape")
  await expect(page(app, "Due")).toBeVisible()
})

test("goes back and forward from the window bar", async ({ app }) => {
  const back = app.getByRole("button", { name: "Go back" })
  const forward = app.getByRole("button", { name: "Go forward" })
  await expect(back).toHaveAttribute("aria-disabled", "true")
  await app.keyboard.press("Meta+3")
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
  await app.keyboard.press("Meta+3")
  await page(app, "Projects").getByRole("link", { name: "Client" }).waitFor()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("Enter")
  await expect(crumbs(app)).toHaveText("ProjectsClient")
  await app.keyboard.press("c")
  await app.keyboard.type("Draft contract")
  await app.keyboard.press("Enter")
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
  await app.keyboard.press("Meta+3")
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
  await app.keyboard.press("Meta+5")
  await app.getByRole("button", { name: "New automation" }).click()
  await expect(crumbs(app)).toHaveText("AutomationsNew automation")
  await expect(app.getByRole("textbox", { name: "Name" })).toBeFocused()
})
