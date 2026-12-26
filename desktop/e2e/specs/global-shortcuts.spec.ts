import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

function recorder(app: Page, label: string) {
  return app.getByRole("button", { name: `Change shortcut: ${label}` })
}

test.beforeEach(async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
})

test("changes the shortcut that opens nx-todo and keeps quick capture", async ({
  app,
}) => {
  await expect(recorder(app, "Open nx-todo")).toHaveText("⌥⇧Space")
  await recorder(app, "Open nx-todo").click()
  await app.keyboard.press("Control+Alt+o")
  await expect(app.getByText("Shortcut saved.")).toBeVisible()
  await expect(recorder(app, "Open nx-todo")).toHaveText("⌃⌥O")
  await expect(recorder(app, "Quick capture")).toHaveText("⌘⇧Space")
})

test("changes the shortcut of the focus list", async ({ app }) => {
  await expect(recorder(app, "Focus list")).toHaveText("⌃⇧Space")
  await recorder(app, "Focus list").click()
  await app.keyboard.press("Control+Alt+l")
  await expect(app.getByText("Shortcut saved.")).toBeVisible()
  await expect(recorder(app, "Focus list")).toHaveText("⌃⌥L")
})

test("refuses the keys of the other shortcut while recording", async ({
  app,
}) => {
  await recorder(app, "Open nx-todo").click()
  await expect(recorder(app, "Open nx-todo")).toHaveText("Press the keys...")
  await app.evaluate(
    "window.board.pressGlobalShortcut('CmdOrCtrl+Shift+Space')"
  )
  await expect(
    app.getByText(
      "“Quick capture” already uses this shortcut. Choose another one."
    )
  ).toBeVisible()
  await expect(recorder(app, "Open nx-todo")).toHaveText("⌥⇧Space")
})

test("refuses the keys of a global shortcut for an action inside nx-todo", async ({
  app,
}) => {
  const action = app.getByRole("button", { name: /^Change shortcut: / }).last()
  const keys = await action.textContent()
  await action.click()
  await expect(action).toHaveText("Press the keys...")
  await app.evaluate("window.board.pressGlobalShortcut('Alt+Shift+Space')")
  await expect(
    app.getByText(
      "“Open nx-todo” already uses this shortcut. Choose another one."
    )
  ).toBeVisible()
  await expect(action).toHaveText(keys ?? "")
})

test("finds the shortcut by searching the settings", async ({ app }) => {
  await app.keyboard.press("Meta+f")
  await app.keyboard.type("open nx-todo")
  await expect(recorder(app, "Open nx-todo")).toBeVisible()
})
