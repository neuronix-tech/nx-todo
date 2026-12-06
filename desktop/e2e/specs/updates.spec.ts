import { expect, test } from "../support/app"

test("offers a new version and installs it", async ({ app }) => {
  await app.evaluate(() => localStorage.setItem("update", "0.2.0"))
  await app.reload()
  const offer = app.getByText("nx-todo 0.2.0 is ready to install.")
  await expect(offer).toBeVisible({ timeout: 10_000 })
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

test("says when the app is up to date", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("SE05")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+6")
  await expect(app.getByText("Version 0.1.0")).toBeVisible()
  await expect(app.getByText("You have the latest version.")).toBeVisible()
})
