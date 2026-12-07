import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

function syncStatus(app: Page) {
  return app.getByRole("button", {
    name: /^(Syncing\.\.\.|Synced .+|.+ could not sync)$/,
  })
}

async function syncCalls(app: Page): Promise<number> {
  const commands: string[] = await app.evaluate("window.board.commands")
  return commands.filter((command) => command === "sync_now").length
}

test("syncs every app with ⌘R and keeps the page as it was", async ({
  app,
}) => {
  const status = syncStatus(app)
  await expect(status).toContainText("Synced")
  await app.keyboard.press("Meta+f")
  await app.keyboard.type("proposal")
  await app.keyboard.press("Meta+r")
  await expect(status).toHaveText("Syncing...")
  await expect(status.locator("[data-slot=dot-wave]")).toBeVisible()
  await expect(status).toHaveText("Synced just now")
  await expect(status.locator("[data-slot=dot-wave]")).toHaveCount(0)
  await expect(app.getByPlaceholder("Search tasks...")).toHaveValue("proposal")
  expect(await syncCalls(app)).toBe(1)
})

test("runs one sync when ⌘R is pressed again during a sync", async ({
  app,
}) => {
  await app.keyboard.press("Meta+r")
  await app.keyboard.press("Meta+r")
  await app.keyboard.press("Meta+r")
  await expect(syncStatus(app)).toHaveText("Synced just now")
  expect(await syncCalls(app)).toBe(1)
})

test("names the app that could not sync and shows its error", async ({
  app,
}) => {
  await app.evaluate(() =>
    localStorage.setItem("linearSyncError", "Sign in to Linear in Orca.")
  )
  await app.keyboard.press("Meta+r")
  await expect(syncStatus(app)).toHaveText("Linear could not sync")
  await expect(app.locator("[data-slot=toast]")).toContainText(
    "Sign in to Linear in Orca."
  )
  await syncStatus(app).hover()
  await expect(app.locator("[data-slot=tooltip-content]")).toHaveText(
    "Linear could not sync. Sign in to Linear in Orca. Sync again to retry.⌘R"
  )
  await app.evaluate(() => localStorage.removeItem("linearSyncError"))
  await syncStatus(app).click()
  await expect(syncStatus(app)).toHaveText("Synced just now")
})

test("syncs from the command menu, which shows the shortcut", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("IN02")
  await expect(
    app.getByRole("option", { name: /Sync your apps/ })
  ).toContainText("⌘R")
  await app.keyboard.press("Enter")
  await expect(syncStatus(app)).toHaveText("Synced just now")
  expect(await syncCalls(app)).toBe(1)
})
