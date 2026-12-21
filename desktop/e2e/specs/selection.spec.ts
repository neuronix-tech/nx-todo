import type { Page } from "@playwright/test"

import { card, expect } from "../support/app"
import { openBoard, readTasks, rows, selected, test } from "../support/rows"

for (const layout of ["Board", "List", "Table"]) {
  test(`selects ranges with the keyboard in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    await card(page, "Task 1").hover()
    await page.keyboard.press("x")
    await page.keyboard.press("Shift+ArrowDown")
    await page.keyboard.press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 1", "Task 2", "Task 3"])
    await page.keyboard.press("Shift+ArrowUp")
    expect(await selected(page)).toEqual(["Task 1", "Task 2"])
    for (const key of ["ArrowDown", "j", "j", "k"]) {
      await page.keyboard.press(key)
    }
    expect(await selected(page)).toEqual(["Task 1", "Task 2"])
    await page.keyboard.press("Shift+ArrowDown")
    expect(await selected(page)).toEqual([
      "Task 1",
      "Task 2",
      "Task 4",
      "Task 5",
    ])
  })

  test(`selects with the pointer in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    await card(page, "Task 2").hover()
    await page.getByRole("checkbox", { name: "Select Task 2" }).click()
    await card(page, "Task 4").click({ modifiers: ["Shift"] })
    await card(page, "Task 7").click({ modifiers: ["Meta"] })
    expect(await selected(page)).toEqual([
      "Task 2",
      "Task 3",
      "Task 4",
      "Task 7",
    ])
    await card(page, "Task 3").click({ modifiers: ["Meta"] })
    expect(await selected(page)).toEqual(["Task 2", "Task 4", "Task 7"])
  })
}

for (const layout of ["Board", "List", "Table"]) {
  test(`follows the rules of shift and the arrows in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    const press = async (...keys: string[]) => {
      for (const key of keys) await page.keyboard.press(key)
    }
    await card(page, "Task 3").hover()
    await press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 3"])
    await press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 3", "Task 4"])
    await press("Shift+ArrowUp")
    expect(await selected(page)).toEqual(["Task 3"])
    await press("Shift+ArrowUp", "Shift+ArrowUp", "Shift+ArrowUp")
    expect(await selected(page)).toEqual(["Task 1", "Task 2", "Task 3"])
    await press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 2", "Task 3"])

    await press("Escape")
    await card(page, "Task 5").hover()
    await press("x", "ArrowUp", "ArrowUp")
    await press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 3", "Task 4", "Task 5"])
    await press("Shift+ArrowDown")
    expect(await selected(page)).toEqual(["Task 3", "Task 5"])
    await press("Shift+ArrowDown", "Shift+ArrowDown")
    expect(await selected(page)).toEqual([
      "Task 3",
      "Task 5",
      "Task 6",
      "Task 7",
    ])
    await press("Shift+ArrowUp", "Shift+ArrowUp")
    expect(await selected(page)).toEqual(["Task 3", "Task 5"])
  })

  test(`a shift click replaces only its last range in the ${layout.toLowerCase()}`, async ({
    page,
  }) => {
    await openBoard(page, rows(8), layout)
    await card(page, "Task 6").hover()
    await page.keyboard.press("x")
    await card(page, "Task 3").hover()
    await page.keyboard.press("x")
    await card(page, "Task 2").click({ modifiers: ["Shift"] })
    expect(await selected(page)).toEqual(["Task 2", "Task 3", "Task 6"])
    await card(page, "Task 4").click({ modifiers: ["Shift"] })
    expect(await selected(page)).toEqual(["Task 3", "Task 4", "Task 6"])
    await card(page, "Task 4").click({ modifiers: ["Meta"] })
    await card(page, "Task 8").click({ modifiers: ["Shift"] })
    expect(await selected(page)).toEqual([
      "Task 3",
      "Task 4",
      "Task 5",
      "Task 6",
      "Task 7",
      "Task 8",
    ])
  })
}

async function readQuickView(page: Page) {
  return page.getByRole("complementary", { name: "Quick view" }).innerText()
}

test("Escape closes the quick view, then clears the selection", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 1").hover()
  await page.keyboard.press("x")
  await page.keyboard.press("Space")
  expect(await readQuickView(page)).toContain("Task 1")
  await page.keyboard.press("ArrowDown")
  expect(await readQuickView(page)).toContain("Task 2")
  await page.keyboard.press("Escape")
  await expect(page.getByLabel("Quick view")).toHaveCount(0)
  expect(await selected(page)).toEqual(["Task 1"])
  await page.keyboard.press("Escape")
  expect(await selected(page)).toEqual([])
})

test("pressing select all again clears the selection", async ({ page }) => {
  await openBoard(page, rows(6), "List")
  await card(page, "Task 2").hover()
  await page.keyboard.press("x")
  await page.keyboard.press("Meta+a")
  await expect(page.getByText("6 selected")).toBeVisible()
  await page.keyboard.press("Meta+a")
  expect(await selected(page)).toEqual([])
  await page.keyboard.press("Meta+a")
  await expect(page.getByText("6 selected")).toBeVisible()
})

test("selects the tasks that are scrolled out of sight", async ({ page }) => {
  await openBoard(page, rows(300), "List")
  await page.keyboard.press("Meta+a")
  await expect(page.getByText("300 selected")).toBeVisible()
  await page.keyboard.press("p")
  await page.keyboard.type("urgent")
  await page.keyboard.press("Enter")
  await expect
    .poll(async () =>
      (await readTasks(page)).every(({ priority }) => priority === "urgent")
    )
    .toBe(true)
})

test("opening a task keeps the selection, and changing tab clears it", async ({
  page,
}) => {
  await openBoard(page, rows(4), "List")
  await card(page, "Task 1").hover()
  await page.keyboard.press("x")
  await card(page, "Task 3").click()
  await expect(page.getByRole("textbox", { name: "Description" })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByText("1 selected")).toBeVisible()
  await page.getByRole("button", { name: "Board", exact: true }).click()
  await expect(page.getByText("1 selected")).toBeVisible()
  await page.keyboard.press("3")
  await expect(page.getByText("1 selected")).toHaveCount(0)
})

test("a task that leaves the page leaves the selection", async ({ page }) => {
  await openBoard(page, rows(4), "List")
  await page.keyboard.press("Meta+a")
  await page.keyboard.press("Meta+f")
  await page.keyboard.type("Task 2")
  await expect(page.getByText("1 selected")).toBeVisible()
})
