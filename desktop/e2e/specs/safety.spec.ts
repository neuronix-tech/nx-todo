import type { Page } from "@playwright/test"

import type { Task, TaskText } from "@/types/bindings/tasks"

import { card, expect, test } from "../support/app"

interface Board {
  tasks: Task[]
  texts: Record<string, TaskText>
}

const TITLE = "What needs to be done?"

async function readTask(app: Page, title: string) {
  const board = await app.evaluate<Board>("window.board")
  return board.tasks.find((task) => task.title === title)
}

async function readDescription(app: Page, id: string) {
  const board = await app.evaluate<Board>("window.board")
  return board.texts[id]?.description
}

async function createTask(app: Page, title: string) {
  await app.getByPlaceholder(TITLE).fill(title)
  await app.keyboard.press("Meta+Enter")
  await expect(app.getByPlaceholder(TITLE)).toBeHidden()
}

async function setPriority(app: Page) {
  await app.keyboard.press("p")
  await app.keyboard.type("urgent")
  await app.keyboard.press("Enter")
}

test("a shortcut changes the task that is open", async ({ app }) => {
  await card(app, "Send proposal").click()
  await expect(app.getByLabel("Title")).toBeVisible()
  await app.keyboard.press("c")
  await createTask(app, "Second")
  await setPriority(app)
  await expect
    .poll(async () => (await readTask(app, "Send proposal"))?.priority)
    .toBe("urgent")
  expect((await readTask(app, "Second"))?.priority).toBe("none")
})

test("a shortcut never changes a hidden task", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.getByRole("link", { name: /^Client/ }).click()
  await expect(app.getByText("You have no tasks here")).toBeVisible()
  await app.keyboard.press("s")
  await expect(app.getByRole("dialog")).toHaveCount(0)
})

test("keeps what was typed in a new task", async ({ app }) => {
  await app.keyboard.press("c")
  await app.getByPlaceholder(TITLE).fill("Half written")
  await app.keyboard.press("Escape")
  await expect(app.getByPlaceholder(TITLE)).toBeHidden()
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder(TITLE)).toHaveValue("Half written")
  await createTask(app, "Finished")
  await app.keyboard.press("c")
  await expect(app.getByPlaceholder(TITLE)).toHaveValue("")
})

test("a new task of an empty project is in that project", async ({ app }) => {
  await app.getByRole("link", { name: /^Client/ }).click()
  await expect(app.getByText("You have no tasks here")).toBeVisible()
  await app.getByRole("button", { name: /^New task/ }).click()
  await createTask(app, "For client")
  await expect(card(app, "For client")).toBeVisible()
})

test("a filter by something that was deleted is ignored", async ({ app }) => {
  await app.evaluate(() => {
    const filters = {
      statusIds: [],
      priorities: [],
      tagIds: ["deleted"],
      projectIds: [],
      apps: [],
      due: [],
    }
    const page = { layout: "board", sort: "manual", filters }
    const state = { pages: { "/": page }, tableSorts: {} }
    localStorage.setItem("settings", JSON.stringify({ state, version: 0 }))
  })
  await app.reload()
  await expect(card(app, "Send proposal")).toBeVisible()
  await app.keyboard.press("c")
  await createTask(app, "Clean")
  expect((await readTask(app, "Clean"))?.tagIds).toEqual([])
})

test("undo skips what was already undone", async ({ app }) => {
  await card(app, "Review design").hover()
  await setPriority(app)
  await expect
    .poll(async () => (await readTask(app, "Review design"))?.priority)
    .toBe("urgent")
  await app.keyboard.press("Backspace")
  await app.keyboard.press("Meta+Enter")
  await expect(card(app, "Review design")).toBeHidden()
  await app.getByRole("button", { name: "Undo" }).first().click()
  await expect
    .poll(async () => (await readTask(app, "Review design"))?.priority)
    .toBe("urgent")
  await app.keyboard.press("Meta+z")
  await expect
    .poll(async () => (await readTask(app, "Review design"))?.priority)
    .toBe("high")
})

test("undoes text in the order it was written", async ({ app }) => {
  await card(app, "Review design").click()
  const description = app.getByRole("textbox", { name: "Description" })
  await description.click()
  await app.keyboard.type("First")
  await app.keyboard.press("Escape")
  await expect.poll(() => readDescription(app, "b")).toBe("First")
  await setPriority(app)
  await description.focus()
  await app.keyboard.press("Meta+ArrowDown")
  await app.keyboard.type(" second")
  await app.keyboard.press("Escape")
  await expect.poll(() => readDescription(app, "b")).toBe("First second")
  await app.keyboard.press("Meta+z")
  await expect.poll(() => readDescription(app, "b")).toBe("First")
  expect((await readTask(app, "Review design"))?.priority).toBe("urgent")
})

test("choosing the same day keeps the due date", async ({ app }) => {
  await card(app, "Review design").click()
  const picker = app.getByRole("button", { name: "Due date" })
  await picker.click()
  await app.getByRole("button", { name: "Today", exact: true }).click()
  await expect
    .poll(async () => (await readTask(app, "Review design"))?.dueDate)
    .toBeTruthy()
  await picker.click()
  await app.locator("[data-selected-single=true]").click()
  expect((await readTask(app, "Review design"))?.dueDate).toBeTruthy()
})

test("titles stay readable in a narrow window", async ({ app }) => {
  await app.setViewportSize({ width: 900, height: 700 })
  await app.getByRole("button", { name: "List", exact: true }).click()
  const title = app.getByText("Send proposal").first()
  expect((await title.boundingBox())?.width).toBeGreaterThan(60)
})
