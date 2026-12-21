import { expect, test } from "../support/app"
import { openBoard, rows } from "../support/rows"

import type { Page } from "@playwright/test"

test("picks several tags without closing, and the chip sums them up", async ({
  app,
}) => {
  await app.keyboard.press("c")
  await app.getByRole("button", { name: "Tags" }).click()
  await app.getByRole("option", { name: /sales/ }).click()
  await app.keyboard.type("ops")
  await app.keyboard.press("Enter")
  const options = app.getByRole("option")
  await expect(app.getByRole("option", { name: /^sales/ })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await expect(app.getByRole("option", { name: /^ops/ })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await expect(options.first()).toBeVisible()
  await app.keyboard.press("Escape")
  await expect(app.getByRole("button", { name: "Tags" })).toContainText(
    "2 tags"
  )
})

test("creates a tag with its color and edits it in the settings", async ({
  app,
}) => {
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("se07")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Clients")
  await app.getByRole("radio", { name: "sky" }).click()
  await app.keyboard.press("Meta+Enter")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("se08")
  await app.keyboard.press("Enter")
  await app.keyboard.type("clients")
  await app.keyboard.press("Enter")
  const dialog = app.getByRole("dialog", { name: "Edit tag" })
  await expect(dialog.getByRole("radio", { name: "sky" })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await dialog.getByLabel("Name").fill("Customers")
  await dialog.getByRole("radio", { name: "pink" }).click()
  await app.keyboard.press("Meta+Enter")
  await expect(dialog).toHaveCount(0)
  await app.keyboard.press("Meta+6")
  await expect(
    app.getByRole("button", { name: "Edit Customers" })
  ).toBeVisible()
})

const TAG_NAMES = ["sales", "backend", "waiting on client"]

async function openTagged(page: Page, layout: string, width: number) {
  await page.setViewportSize({ width, height: 800 })
  const title = "Task 1 moves the customer billing records to the new account"
  await openBoard(
    page,
    rows(1, { title, tagIds: ["sales", "tag-2", "tag-3"] }),
    layout
  )
  await page.evaluate(async (names) => {
    for (const name of names) {
      await window.__TAURI_INTERNALS__.invoke("create_tag", { name })
    }
  }, TAG_NAMES.slice(1))
  await expect(
    page.locator("[data-task-id]").getByText(TAG_NAMES[2] ?? "")
  ).toHaveCount(1)
}

function readTags(page: Page) {
  return page.evaluate((names) => {
    const spans = [...document.querySelectorAll("[data-task-id] span")].filter(
      (span) => span.checkVisibility({ visibilityProperty: true })
    )
    const shown = spans.filter((span) => names.includes(span.textContent))
    const texts = shown.filter((span) => span.childElementCount === 0)
    const more = spans.find((span) => /^\+\d$/.test(span.textContent))
    return {
      names: texts.map((span) => span.textContent),
      narrowest: Math.min(...texts.map((span) => span.clientWidth)),
      hidden: Number(more?.textContent ?? 0),
    }
  }, TAG_NAMES)
}

const WIDTHS = {
  List: [900, 1000, 1100, 1280, 1440, 1700, 1280, 900],
  Table: [1160, 1280, 1440, 1700, 1280, 1160],
}

for (const [layout, widths] of Object.entries(WIDTHS)) {
  test(`shows readable tags and counts the rest in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openTagged(page, layout, 1280)
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 })
      await expect
        .poll(async () => {
          const { names, hidden } = await readTags(page)
          return names.length + hidden
        })
        .toBe(3)
      const { names, narrowest } = await readTags(page)
      expect(names[0]).toBe("sales")
      expect(narrowest).toBeGreaterThanOrEqual(24)
    }
  })
}

test("names the tags that do not fit", async ({ page }) => {
  await openTagged(page, "Table", 1280)
  await page.getByText(/^\+\d$/).hover()
  await expect(page.locator("[data-slot='tooltip-content']")).toContainText(
    "waiting on client"
  )
})

test("shows every tag in full on the task page", async ({ page }) => {
  await openTagged(page, "List", 1440)
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  const tags = page.getByRole("button", { name: "Tags", exact: true })
  for (const name of TAG_NAMES) {
    const text = tags.getByText(name, { exact: true })
    await expect(text).toBeVisible()
    expect(
      await text.evaluate(
        (element) => element.scrollWidth <= element.clientWidth
      )
    ).toBe(true)
  }
  const label = await page
    .locator("[data-slot='task-page']")
    .getByText("Tags", { exact: true })
    .boundingBox()
  const first = await tags.getByText("sales", { exact: true }).boundingBox()
  const middle = (box: typeof label) => (box ? box.y + box.height / 2 : NaN)
  expect(Math.abs(middle(label) - middle(first))).toBeLessThan(3)
})
