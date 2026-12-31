import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"
import { tell } from "../support/tell"

function title(app: Page) {
  return app.getByRole("textbox", { name: "Title" })
}

function renames(app: Page) {
  return app.evaluate<string[]>("window.board.renames")
}

async function openTask(app: Page) {
  await card(app, "Review design").click()
  await expect(title(app)).toHaveValue("Review design")
  await title(app).focus()
  await title(app).evaluate((field: HTMLTextAreaElement) =>
    field.setSelectionRange(field.value.length, field.value.length)
  )
}

test("one edit with pauses is one change and one undo", async ({ app }) => {
  await openTask(app)
  for (const word of [" of", " the", " home", " page"]) {
    await app.keyboard.type(word)
    await app.waitForTimeout(700)
  }
  expect(await renames(app)).toEqual([])
  await app.keyboard.press("Enter")
  await expect
    .poll(() => renames(app))
    .toEqual(["Review design of the home page"])
  await expect(title(app)).toHaveValue("Review design of the home page")
  await app.keyboard.press("Escape")
  await app.keyboard.press("Meta+z")
  await expect(title(app)).toHaveValue("Review design")
})

test("leaving without a change saves nothing", async ({ app }) => {
  await openTask(app)
  await app.keyboard.type("s")
  await app.keyboard.press("Backspace")
  await app.keyboard.press("Enter")
  await title(app).fill("   ")
  await app.keyboard.press("Enter")
  await expect(title(app)).toHaveValue("Review design")
  expect(await renames(app)).toEqual([])
})

test("saves the title when the task closes", async ({ app }) => {
  await openTask(app)
  await app.keyboard.type(" now")
  await app.goBack()
  await expect(card(app, "Review design now")).toBeVisible()
  expect(await renames(app)).toEqual(["Review design now"])
})

test("saves the title when the person leaves the window", async ({ app }) => {
  await openTask(app)
  await app.keyboard.type(" today")
  await tell(app, "tauri://blur", null)
  await expect.poll(() => renames(app)).toEqual(["Review design today"])
  await expect(title(app)).toHaveValue("Review design today")
  await app.keyboard.press("Enter")
  expect(await renames(app)).toHaveLength(1)
})

test("saves a title that was being written when nx-todo closed", async ({
  app,
}) => {
  await openTask(app)
  await app.keyboard.type(" again")
  await app.goto("/")
  await expect(card(app, "Review design again")).toBeVisible()
  expect(await renames(app)).toEqual(["Review design again"])
})

test("Enter saves the title before the description is on screen", async ({
  app,
}) => {
  await app.evaluate(`
    const desktop = window.__TAURI_INTERNALS__
    const { invoke } = desktop
    desktop.invoke = (command, args) =>
      command === "get_task_text"
        ? new Promise(() => undefined)
        : invoke(command, args)
  `)
  await openTask(app)
  await app.keyboard.type(" today")
  await app.keyboard.press("Enter")
  await expect.poll(() => renames(app)).toEqual(["Review design today"])
})
