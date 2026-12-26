import type { Page } from "@playwright/test"

import { card, column, expect, test } from "../support/app"

async function run(app: Page, text: string) {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type(text)
  await app.keyboard.press("Enter")
}

test("runs a transaction by its code", async ({ app }) => {
  await run(app, "se00")
  await expect(app.getByRole("main")).toContainText("General")
  await run(app, "ta01")
  await expect(app.getByPlaceholder("Task title")).toBeFocused()
})

test("changes the current task by typing the result", async ({ app }) => {
  await card(app, "Review design").hover()
  await run(app, "waiting")
  await expect(column(app, "Waiting")).toContainText("Review design")
  await run(app, "urgnet")
  await expect(card(app, "Review design").getByLabel("Urgent")).toBeVisible()
})

test("asks for the task when none is open", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  await run(app, "ta04")
  await app.keyboard.type("fix login")
  await app.keyboard.press("Enter")
  await app.keyboard.type("done")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+1")
  await app.keyboard.press("3")
  await expect(column(app, "Done")).toContainText("Fix login")
})

test("goes into a task with Tab and back with Backspace", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("fix login")
  await app.keyboard.press("Tab")
  await expect(app.getByPlaceholder(/What do you want/)).toBeFocused()
  await app.keyboard.press("Backspace")
  await expect(app.getByPlaceholder(/^Search for tasks/)).toBeFocused()
})

test("shows only transactions after >", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type(">design")
  await expect(app.getByText("No results.")).toBeVisible()
})

test("changes an item of another app by its code", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.getByRole("option", { name: /Fix login/ }).click()
  await expect(card(app, "Review design")).toContainText("ENG-1")
  await card(app, "Review design").hover()
  await run(app, "li04")
  await app.keyboard.type("review")
  await app.keyboard.press("Enter")
  await card(app, "Review design").click()
  await expect(
    app.getByRole("button", { name: "Status of ENG-1" })
  ).toContainText("In Review")
})

test("controls the sidebar by writing what to do", async ({ app }) => {
  const client = app
    .locator("[data-slot=sidebar-container]")
    .getByRole("link", { name: /^Client/ })
  const mainEdge = async () => (await app.getByRole("main").boundingBox())?.x
  await run(app, "close the projects side bar")
  await expect(client).toHaveCount(0)
  await run(app, "expand projects")
  await expect(client).toBeVisible()
  await run(app, "collapse all the side bar")
  await expect(client).toHaveCount(0)
  await run(app, "hide sidebar")
  await expect.poll(mainEdge).toBe(0)
  await run(app, "expand all")
  await expect(client).toBeVisible()
  await expect.poll(mainEdge).toBe(260)
})

test("asks for the value a transaction needs", async ({ app }) => {
  await run(app, "pr01")
  await app.keyboard.type("Website")
  await app.keyboard.press("Enter")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("create_project")
  await expect(app.getByRole("main")).toContainText("Website")
  await app.keyboard.press("Meta+1")
  await card(app, "Review design").hover()
  await run(app, "or01")
  await app.keyboard.type("website")
  await app.keyboard.press("Enter")
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toContain("create_task_worktree")
})

test("filters, sorts and clears by writing it", async ({ app }) => {
  await run(app, "filter by high")
  await expect(card(app, "Send proposal")).toHaveCount(0)
  await run(app, "sort by newest")
  await expect(app.getByRole("button", { name: "Newest" })).toBeVisible()
  await run(app, "clear filters")
  await expect(card(app, "Send proposal")).toBeVisible()
})

test("connects an app by writing it", async ({ app }) => {
  await run(app, "connect github")
  await expect(app.getByRole("region", { name: "GitHub" })).toBeVisible()
})

test("shows the day of each date for an item of another app", async ({
  app,
}) => {
  await app.clock.setFixedTime(new Date(2026, 11, 26, 12))
  await card(app, "Review design").hover()
  await app.keyboard.press("a")
  await app.getByRole("option", { name: /Linear/ }).click()
  await app.getByRole("option", { name: /Fix login/ }).click()
  await expect(card(app, "Review design")).toContainText("ENG-1")
  await card(app, "Review design").hover()
  await run(app, "li06")
  await app.keyboard.type("next month")
  await expect(app.getByRole("option")).toHaveText(/^Friday.*Jan 1, 2027/)
})
