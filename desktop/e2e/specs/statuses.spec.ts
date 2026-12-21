import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

function category(app: Page, name: string) {
  return app.getByRole("region", { name, exact: true })
}

async function names(app: Page, label: string) {
  return category(app, label)
    .getByRole("listitem")
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute("aria-label"))
    )
}

test("orders the statuses of a category with the keyboard", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  const handle = app.getByRole("button", { name: "Move Waiting" })
  await handle.focus()
  for (const key of ["Space", "ArrowUp", "ArrowUp", "Space"]) {
    await app.keyboard.press(key)
    await app.waitForTimeout(250)
  }
  await expect
    .poll(() => names(app, "In progress"))
    .toEqual(["Waiting", "In progress", "Needs review"])
})

test("keeps the last status of a category", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  await app.getByRole("button", { name: "Options of Done" }).click()
  await expect(
    app.getByRole("menuitem", { name: "Delete status" })
  ).toHaveAttribute("aria-disabled", "true")
})

test("creates a status in a category from a transaction", async ({ app }) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("se06")
  await app.keyboard.press("Enter")
  await app.keyboard.type("not started")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Next up")
  await app.keyboard.press("Meta+Enter")
  await app.keyboard.press("Meta+6")
  await expect
    .poll(() => names(app, "Not started"))
    .toEqual(["To do", "Next up"])
})

test("deleting a status shows every status to take its tasks", async ({
  app,
}) => {
  await app.keyboard.press("Meta+6")
  await app.getByRole("button", { name: "Options of Needs review" }).click()
  await app.getByRole("menuitem", { name: "Delete status" }).click()
  const choices = app.getByRole("radiogroup", { name: "Where its tasks go" })
  await expect(choices.getByRole("radio")).toHaveCount(6)
  await expect(
    choices.getByRole("radio", { name: /In progress/ })
  ).toBeChecked()
  await expect(
    choices.getByRole("radio", { name: /In progress/ })
  ).toBeFocused()
  await app.keyboard.press("ArrowDown")
  await expect(choices.getByRole("radio", { name: /Waiting/ })).toBeChecked()
  await choices.locator("label").filter({ hasText: "Done" }).click()
  await expect(app.getByText("Its tasks will be finished.")).toBeVisible()
  await app.keyboard.press("Meta+Enter")
  await expect
    .poll(() => names(app, "In progress"))
    .toEqual(["In progress", "Waiting"])
})

test("the handle of a status hides once its menu closes", async ({ app }) => {
  await app.keyboard.press("Meta+6")
  await app.getByRole("button", { name: "Options of Waiting" }).click()
  await app.getByRole("menuitem", { name: "Delete status" }).click()
  await expect(app.getByRole("dialog")).toBeVisible()
  await app.keyboard.press("Escape")
  await expect(app.getByRole("dialog")).toHaveCount(0)
  await app.mouse.move(5, 300)
  await expect(app.getByRole("button", { name: "Move Waiting" })).toHaveCSS(
    "opacity",
    "0"
  )
})
