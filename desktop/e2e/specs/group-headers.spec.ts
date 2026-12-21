import { expect, type Page } from "@playwright/test"

import { openBoard, rows, selected, test } from "../support/rows"

function header(page: Page, name: string) {
  return page.getByRole("button", { name }).and(page.locator("[aria-expanded]"))
}

function focused(page: Page) {
  return page.locator("[data-highlighted][data-outlined]")
}

function twoGroups(first: number, second: number) {
  return [
    ...rows(first, { statusId: "in-progress" }),
    ...rows(second).map((task, index) => ({
      ...task,
      id: `other-${index + 1}`,
      number: first + index + 1,
      title: `Other ${index + 1}`,
    })),
  ]
}

for (const layout of ["List", "Table"]) {
  test(`${layout}: the arrows stop on headers and X, Space and Enter fold them`, async ({
    page,
  }) => {
    await openBoard(page, twoGroups(2, 2), layout)
    const doing = header(page, "In progress")
    const press = async (...keys: string[]) => {
      for (const key of keys) await page.keyboard.press(key)
    }
    await press("ArrowDown")
    await expect(focused(page)).toHaveAttribute("aria-label", "Task 1")
    await press("ArrowUp")
    await expect(doing).toHaveAttribute("data-outlined")
    for (const key of ["x", "Space", "Enter"]) {
      await press(key)
      await expect(doing).toHaveAttribute("aria-expanded", "false")
      await expect(doing).toHaveAttribute("data-outlined")
      await press(key)
      await expect(doing).toHaveAttribute("aria-expanded", "true")
    }
    expect(await selected(page)).toEqual([])
    await press("x", "ArrowDown")
    await expect(header(page, "To do")).toHaveAttribute("data-outlined")
    await press("j")
    await expect(focused(page)).toHaveAttribute("aria-label", "Other 1")
    await press("k", "k", "Enter", "ArrowDown", "x")
    expect(await selected(page)).toEqual(["Task 1"])
  })
}

test("selecting with Shift skips the headers", async ({ page }) => {
  await openBoard(page, twoGroups(1, 1), "List")
  for (const key of ["ArrowDown", "ArrowDown", "Shift+ArrowDown"]) {
    await page.keyboard.press(key)
  }
  expect(await selected(page)).toEqual(["Other 1"])
  await page.keyboard.press("Shift+ArrowUp")
  expect(await selected(page)).toEqual(["Task 1", "Other 1"])
})

for (const layout of ["List", "Table"]) {
  test(`${layout}: a header out of sight scrolls into view`, async ({
    page,
  }) => {
    await openBoard(page, twoGroups(60, 60), layout)
    for (let step = 0; step < 61; step += 1) {
      await page.keyboard.press("ArrowDown")
    }
    const todo = header(page, "To do")
    await expect(todo).toHaveAttribute("data-outlined")
    await expect(todo).toBeInViewport({ ratio: 1 })
    await page.keyboard.press("ArrowUp")
    const doing = header(page, "In progress")
    await doing.click()
    await expect(doing).toHaveAttribute("data-highlighted")
    await expect(doing).toBeInViewport({ ratio: 1 })
    await page.keyboard.press("Enter")
    await expect(doing).toHaveAttribute("aria-expanded", "true")
  })
}
