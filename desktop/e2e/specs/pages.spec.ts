import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"

function crumbs(app: Page) {
  return app.getByRole("navigation", { name: "breadcrumb" }).last()
}

test("goes to every page from the keyboard", async ({ app }) => {
  const pages = ["Tasks", "Projects", "Views", "Automations", "Integrations"]
  for (const [index, title] of pages.entries()) {
    await app.keyboard.press(`Meta+${index + 1}`)
    await expect(crumbs(app)).toHaveText(title)
  }
})

test("shows a project on its own page and creates tasks in it", async ({
  app,
}) => {
  await app.keyboard.press("Meta+2")
  await app.getByRole("link", { name: "Client" }).waitFor()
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
  await expect(crumbs(app)).toHaveText("Projects")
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
  await app.getByRole("link", { name: "Client" }).click()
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
  await app.keyboard.press("v")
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

test("the sidebar filters the open page and leads to projects", async ({
  app,
}) => {
  await app.getByRole("button", { name: /^High/ }).click()
  await expect(card(app, "Review design")).toBeVisible()
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await card(app, "Review design").click()
  await app.getByRole("button", { name: /^All tasks/ }).click()
  await expect(card(app, "Send proposal")).toBeVisible()
})
