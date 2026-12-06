import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE

async function openWithUpdate(app: Page, version: string) {
  await app.clock.install()
  await app.evaluate((next) => localStorage.setItem("update", next), version)
  await app.reload()
  await app.clock.runFor(5000)
}

function offer(app: Page, version: string) {
  return app.getByText(`nx-todo ${version} is ready.`)
}

test("offers a new version and installs it", async ({ app }) => {
  await openWithUpdate(app, "0.2.0")
  await expect(offer(app, "0.2.0")).toBeVisible()
  await app.getByRole("button", { name: "Update now" }).click()
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toEqual(
      expect.arrayContaining([
        "plugin:updater|download_and_install",
        "plugin:process|restart",
      ])
    )
})

test("reminds of a closed update one hour later", async ({ app }) => {
  await openWithUpdate(app, "0.2.0")
  await expect(offer(app, "0.2.0")).toBeVisible()
  await app.locator("[data-slot=toast-close]").click()
  await expect(offer(app, "0.2.0")).toBeHidden()
  await app.clock.runFor(HOUR - MINUTE)
  await expect(offer(app, "0.2.0")).toBeHidden()
  await app.clock.runFor(2 * MINUTE)
  await expect(offer(app, "0.2.0")).toBeVisible()
  await expect(offer(app, "0.2.0")).toHaveCount(1)
})

test("offers a closed update again when the app opens", async ({ app }) => {
  await openWithUpdate(app, "0.2.0")
  await app.locator("[data-slot=toast-close]").click()
  await expect(offer(app, "0.2.0")).toBeHidden()
  await app.reload()
  await app.clock.runFor(5000)
  await expect(offer(app, "0.2.0")).toBeVisible()
})

test("keeps the detected update in the top bar", async ({ app }) => {
  const button = app.getByRole("button", { name: "Install", exact: true })
  await expect(button).toBeHidden()
  await openWithUpdate(app, "0.2.0")
  await app.locator("[data-slot=toast-close]").click()
  await expect(button).toBeVisible()
  await expect(app.getByText("Update detected")).toBeVisible()
  await button.click()
  await expect
    .poll(() => app.evaluate("window.board.commands"))
    .toEqual(
      expect.arrayContaining([
        "plugin:updater|download_and_install",
        "plugin:process|restart",
      ])
    )
})

test("removes the button when there is no update", async ({ app }) => {
  await openWithUpdate(app, "0.2.0")
  const button = app.getByRole("button", { name: "Install", exact: true })
  await expect(button).toBeVisible()
  await app.evaluate(() => localStorage.removeItem("update"))
  await app.clock.runFor(HOUR)
  await expect(button).toBeHidden()
  await expect(offer(app, "0.2.0")).toBeHidden()
})

test("says when the app is up to date", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("SE05")
  await app.keyboard.press("Enter")
  const toast = app.locator("[data-slot=toast]")
  await expect(toast).toHaveText("You have the latest version.")
  await app.keyboard.press("Meta+6")
  await expect(app.getByText("Version 0.1.0")).toBeVisible()
  await expect(app.getByText("You have the latest version.")).toHaveCount(2)
})

test("offers a waiting update again from the command menu", async ({ app }) => {
  await openWithUpdate(app, "0.2.0")
  await app.locator("[data-slot=toast-close]").click()
  await expect(offer(app, "0.2.0")).toBeHidden()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("SE05")
  await app.keyboard.press("Enter")
  await expect(offer(app, "0.2.0")).toBeVisible()
})
