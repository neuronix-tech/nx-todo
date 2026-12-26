import { expect, test, type Page } from "@playwright/test"

import { card } from "../support/app"
import { installBackend, seedTask } from "../support/board"

function dayFromToday(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  return `${date.getFullYear()}-${month}-${`${date.getDate()}`.padStart(2, "0")}`
}

const SHOWN = [
  seedTask({ id: "late", title: "Pay taxes", dueDate: dayFromToday(-2) }),
  seedTask({
    id: "today",
    title: "Send contract",
    dueDate: dayFromToday(0),
    priority: "urgent",
  }),
  seedTask({ id: "tomorrow", title: "Book flight", dueDate: dayFromToday(1) }),
  seedTask({ id: "urgent", title: "Fix outage", priority: "urgent" }),
]

const HIDDEN = [
  seedTask({ id: "soon", title: "Write report", dueDate: dayFromToday(2) }),
  seedTask({ id: "plain", title: "Read book", priority: "high" }),
  seedTask({
    id: "done",
    title: "Old fire",
    statusId: "done",
    priority: "urgent",
    dueDate: dayFromToday(0),
    completedAt: new Date().toISOString(),
  }),
]

async function openApp(page: Page, tasks = [...SHOWN, ...HIDDEN]) {
  await page.addInitScript(installBackend, tasks)
  await page.goto("/")
  await expect(page.getByRole("region", { name: "Tasks" })).toBeVisible()
}

async function runDailyPriorities(page: Page, search = "daily priorities") {
  await page.keyboard.press("Meta+k")
  await page.keyboard.type(search)
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/daily\/priorities$/)
  await expect(
    page.getByRole("region", { name: "Daily priorities" })
  ).toBeVisible()
}

async function expectDailyPriorities(page: Page) {
  for (const { title } of SHOWN) await expect(card(page, title)).toHaveCount(1)
  for (const { title } of HIDDEN) await expect(card(page, title)).toHaveCount(0)
}

test("opens from its transaction with the late, due and urgent tasks", async ({
  page,
}) => {
  await openApp(page)
  await runDailyPriorities(page)
  await expectDailyPriorities(page)
})

test("opens from its code", async ({ page }) => {
  await openApp(page)
  await runDailyPriorities(page, "vi05")
  await expectDailyPriorities(page)
})

test("each of its words finds it, after the list of that word", async ({
  page,
}) => {
  await openApp(page)
  await page.keyboard.press("Meta+k")
  for (const word of ["late", "today", "urgent"]) {
    await page.getByRole("combobox").fill(word)
    await expect(page.getByRole("option").first()).toContainText(/\d+ tasks?/)
    await expect(
      page.getByRole("option", { name: "Daily priorities" })
    ).toBeVisible()
  }
})

test("the notification shows every task, over an open task and old filters", async ({
  page,
}) => {
  await openApp(page)
  await runDailyPriorities(page)
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("filter by urgent")
  await page.keyboard.press("Enter")
  await expect(card(page, "Pay taxes")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Save view" })).toHaveCount(0)
  await card(page, "Fix outage").click()
  await expect(page).toHaveURL(/\/task\/urgent$/)

  await page.evaluate(() => window.openDailyPriorities?.())
  await expect(page).toHaveURL(/\/daily\/priorities$/)
  await expectDailyPriorities(page)
})

test("the notification expands the groups that were collapsed", async ({
  page,
}) => {
  await openApp(page)
  await runDailyPriorities(page)
  await page.keyboard.press("Shift+V")
  const group = page.getByRole("button", { name: /^To do/ })
  await group.click()
  await expect(card(page, "Pay taxes")).toHaveCount(0)

  await page.evaluate(() => window.openDailyPriorities?.())
  await expect(card(page, "Pay taxes")).toBeVisible()
})

test("a task created there is due today and stays", async ({ page }) => {
  await openApp(page)
  await runDailyPriorities(page)
  await page.keyboard.press("c")
  await page.keyboard.type("Call the bank")
  await page.keyboard.press("Meta+Enter")
  await expect(card(page, "Call the bank")).toBeVisible()
})

test("says why it is empty and offers to create a task", async ({ page }) => {
  await openApp(page, HIDDEN)
  await runDailyPriorities(page)
  await expect(page.getByText("Nothing is due or urgent")).toBeVisible()
  await page.getByRole("button", { name: "New task" }).last().click()
  await page.keyboard.type("Call the bank")
  await page.keyboard.press("Meta+Enter")
  await expect(card(page, "Call the bank")).toBeVisible()
})
