import type { Locator, Page } from "@playwright/test"

import { column, expect } from "../support/app"
import { openBoard, rows, test } from "../support/rows"

function sidebarLink(page: Page, name: string) {
  return page.getByRole("link", { name: new RegExp(`^${name}`) }).first()
}

async function scrollTo(scroller: Locator, top: number) {
  await scroller.evaluate((element, value) => {
    element.scrollTop = value
  }, top)
  await expect
    .poll(() => scroller.evaluate((element) => element.scrollTop))
    .toBe(top)
}

function readTop(scroller: Locator) {
  return scroller.evaluate((element) => Math.round(element.scrollTop))
}

async function leaveAndComeBack(page: Page) {
  await sidebarLink(page, "Settings").click()
  await expect(page.getByRole("region", { name: "Settings" })).toBeVisible()
  await sidebarLink(page, "Tasks").click()
}

for (const layout of ["List", "Table"]) {
  test(`the ${layout.toLowerCase()} keeps its scroll when coming back`, async ({
    page,
  }) => {
    await openBoard(page, rows(120, { statusId: "todo" }), layout)
    const scroller = page.locator("[role=table], .pb-18").first()
    await scrollTo(scroller, 1500)
    await leaveAndComeBack(page)
    await expect.poll(() => readTop(scroller)).toBe(1500)
  })
}

test("each board column and each tab keep their own scroll", async ({
  page,
}) => {
  await openBoard(page, rows(120, { statusId: "todo" }), "Board")
  const todo = column(page, "To do").locator(".overflow-y-auto")
  await scrollTo(todo, 1200)
  await page.keyboard.press("3")
  await expect(column(page, "Done")).toBeVisible()
  const allTodo = column(page, "To do").locator(".overflow-y-auto")
  await expect.poll(() => readTop(allTodo)).toBe(0)
  await scrollTo(allTodo, 600)
  await page.keyboard.press("1")
  await expect.poll(() => readTop(todo)).toBe(1200)
  await leaveAndComeBack(page)
  await expect.poll(() => readTop(todo)).toBe(1200)
  await page.keyboard.press("3")
  await expect.poll(() => readTop(allTodo)).toBe(600)
})

test("a page keeps its scroll when coming back", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 500 })
  await openBoard(page, rows(3), "List")
  await sidebarLink(page, "Settings").click()
  const settings = page
    .getByRole("region", { name: "Settings" })
    .locator(".overflow-y-auto")
    .first()
  await scrollTo(settings, 400)
  await sidebarLink(page, "Tasks").click()
  await sidebarLink(page, "Settings").click()
  await expect.poll(() => readTop(settings)).toBe(400)
})
