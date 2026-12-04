import { expect, test } from "@playwright/test"

import { installBackend } from "../support/board"

test("offers to reload when a page stops working", async ({ page }) => {
  await page.addInitScript(
    installBackend,
    JSON.parse('[{ "id": "a", "statusId": "todo" }]')
  )
  await page.goto("/")
  await expect(page.getByText("This page stopped working")).toBeVisible()
  const reloaded = page.waitForEvent("load")
  await page.keyboard.press("Enter")
  await reloaded
})
