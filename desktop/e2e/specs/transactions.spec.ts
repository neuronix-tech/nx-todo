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
  await expect(app.getByPlaceholder("What needs to be done?")).toBeFocused()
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
  await expect(column(app, "Done")).toContainText("Fix login")
})

test("goes into a task with Tab and back with Backspace", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("fix login")
  await app.keyboard.press("Tab")
  await expect(app.getByPlaceholder(/What do you want/)).toBeFocused()
  await app.keyboard.press("Backspace")
  await expect(app.getByPlaceholder(/Search, or type a code/)).toBeFocused()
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
