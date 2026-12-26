import type { Page } from "@playwright/test"

import type { Resource } from "@/types/bindings/resources"
import type { Task } from "@/types/bindings/tasks"

import { card, column, dragTo, expect } from "../support/app"
import { openBoard, readTasks, rows, test } from "../support/rows"

const PAUSE_AFTER_OPENING = 450
const LONGER_THAN_THE_CHECK = 900
const REOPEN_TASKS = `
  for (const task of window.board.tasks) task.statusId = "todo"
`
const FINISH_TASKS = `
  for (const task of window.board.tasks) task.statusId = "done"
`
const COME_BACK = `window.dispatchEvent(new Event("focus"))`
const COMMIT_CHANGES = `
  for (const task of window.board.tasks) {
    for (const worktree of task.resources) worktree.title = "ready"
  }
  window.dispatchEvent(new Event("focus"))
`

function worktree(taskId: string, title: string): Resource {
  return {
    id: title,
    taskId,
    provider: "orca",
    externalId: `repo::${title}`,
    title,
    uri: "orca://worktree",
    externalStatus: "todo",
    metadata: {
      containers: [],
      name: null,
      repository: null,
      remote: null,
      branch: title,
      linkedIssue: null,
      path: null,
      agentState: null,
      agentTitle: null,
      agentMessage: null,
      comment: null,
      statusLabel: null,
      statusKind: null,
      checks: null,
      review: null,
      hasConflicts: false,
      scope: null,
      priority: null,
      dueDate: null,
      labels: [],
      timeRange: null,
    },
    isProperty: false,
    endedAt: null,
  }
}

function withWorktrees(names: string[][], values: Partial<Task> = {}): Task[] {
  return rows(names.length, values).map((task, index) => ({
    ...task,
    resources: (names[index] ?? []).map((name) => worktree(task.id, name)),
  }))
}

function question(page: Page) {
  return page.getByRole("alertdialog")
}

async function answer(page: Page, keys: string) {
  await expect(question(page)).toBeVisible()
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await page.keyboard.press(keys)
  await expect(question(page)).toBeHidden()
}

async function neverAsks(page: Page) {
  await page.waitForTimeout(LONGER_THAN_THE_CHECK)
  await expect(question(page)).toHaveCount(0)
}

function deleted(page: Page) {
  return page.evaluate<string[][]>("window.board.deletedWorktrees")
}

async function statusOf(page: Page, id: string) {
  return (await readTasks(page)).find((task) => task.id === id)?.statusId
}

async function selectAll(page: Page, count: number) {
  await card(page, "Task 1").hover()
  await page.keyboard.press("x")
  for (let press = 1; press < count; press += 1) {
    await page.keyboard.press("Shift+ArrowDown")
  }
}

async function chooseStatus(page: Page, name: string) {
  await page.keyboard.press("s")
  await page.keyboard.type(name)
  await page.keyboard.press("Enter")
}

async function markDone(page: Page) {
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta17")
  await page.keyboard.press("Enter")
}

test("moves the task at once, then asks and deletes its worktree", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["login"], ["other"]]), "Board")
  await card(page, "Task 1").hover()
  await chooseStatus(page, "done")
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await expect(question(page)).toContainText("Delete the worktree of “Task 1”?")
  await expect(question(page)).not.toContainText("other")
  expect(await deleted(page)).toEqual([])
  await answer(page, "Meta+Enter")
  await expect(page.getByText("1 worktree deleted.")).toBeVisible()
  expect(await deleted(page)).toEqual([["login"]])
  expect(await statusOf(page, "task-1")).toBe("done")
})

for (const key of ["Enter", "Escape"]) {
  test(`keeps every worktree of several with ${key}`, async ({ page }) => {
    await openBoard(
      page,
      withWorktrees([["one"], ["two"], ["changed"]]),
      "List"
    )
    await selectAll(page, 3)
    await chooseStatus(page, "done")
    await answer(page, key)
    await neverAsks(page)
    expect(await deleted(page)).toEqual([])
    expect(await page.evaluate("window.board.opened")).toEqual([])
  })
}

test("asks after a right click on a selected task", async ({ page }) => {
  await openBoard(page, withWorktrees([["one"], ["two"], ["three"]]), "Board")
  await selectAll(page, 2)
  await card(page, "Task 2").click({ button: "right" })
  await page.getByRole("menuitem", { name: "Status" }).click()
  await page.getByRole("option", { name: "Done" }).click()
  await expect(question(page)).toContainText("Delete the worktrees of 2 tasks?")
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await question(page).getByRole("button", { name: "Delete worktrees" }).click()
  await expect(page.getByText("2 worktrees deleted.")).toBeVisible()
  expect(await deleted(page)).toEqual([["one", "two"]])
  expect(await statusOf(page, "task-3")).not.toBe("done")
})

for (const key of ["Enter", "Escape"]) {
  test(`keeps the worktree with ${key}`, async ({ page }) => {
    await openBoard(page, withWorktrees([["login"]]), "List")
    await card(page, "Task 1").hover()
    await markDone(page)
    await answer(page, key)
    await neverAsks(page)
    expect(await deleted(page)).toEqual([])
    expect(await statusOf(page, "task-1")).toBe("done")
  })
}

test("never asks without a worktree or for another status", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([[], ["login"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await neverAsks(page)
  await card(page, "Task 2").hover()
  await chooseStatus(page, "canceled")
  await expect.poll(() => statusOf(page, "task-2")).toBe("canceled")
  await neverAsks(page)
})

test("asks once for a mixed selection", async ({ page }) => {
  const tasks = withWorktrees([
    ["first"],
    [],
    ["changed"],
    ["second", "third"],
    ["finished"],
  ])
  const [finished] = tasks.slice(4)
  if (!finished) throw new Error("There is no task.")
  finished.statusId = "done"
  finished.completedAt = new Date().toISOString()
  await openBoard(page, tasks, "List")
  await selectAll(page, 5)
  await chooseStatus(page, "done")
  await expect(question(page)).toContainText("Delete the worktrees of 2 tasks?")
  await expect(question(page).getByRole("listitem")).toHaveCount(4)
  await expect(question(page).getByRole("listitem").first()).toContainText(
    "Task: Task 3"
  )
  await expect(question(page)).toContainText("Task: Task 4")
  await expect(question(page)).toContainText("not committed")
  await expect(question(page)).not.toContainText("finished")
  await answer(page, "Meta+Enter")
  await expect(page.getByText("3 worktrees deleted.")).toBeVisible()
  expect((await deleted(page)).flat().toSorted()).toEqual([
    "first",
    "second",
    "third",
  ])
  await neverAsks(page)
})

test("deletes only one of several and keeps the question open", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["first", "second"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(question(page)).toContainText(
    "Delete the 2 worktrees of “Task 1”?"
  )
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await page.getByRole("button", { name: "Delete worktree: first" }).click()
  await expect(question(page)).toContainText("Delete the worktree of “Task 1”?")
  await question(page).getByRole("button", { name: "Keep" }).click()
  await expect(question(page)).toBeHidden()
  expect(await deleted(page)).toEqual([["first"]])
})

test("checks again when the person comes back from resolving a worktree", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["changed"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(question(page)).toContainText("not committed")
  await page.evaluate(COMMIT_CHANGES)
  await expect(question(page)).not.toContainText("not committed")
  await expect(
    question(page).getByRole("button", { name: /^Delete worktree/ })
  ).toBeEnabled()
  await answer(page, "Meta+Enter")
  await expect(page.getByText("1 worktree deleted.")).toBeVisible()
})

for (const field of ["Search tasks...", "Notes"]) {
  test(`waits until the person leaves the field ${field}`, async ({ page }) => {
    await openBoard(page, withWorktrees([["login"]]), "List")
    await card(page, "Task 1").hover()
    if (field === "Notes") {
      await page.keyboard.press("Enter")
      await expect(page).toHaveURL(/\/task\/task-1$/)
    }
    await markDone(page)
    await expect.poll(() => statusOf(page, "task-1")).toBe("done")
    const input =
      field === "Notes"
        ? page.locator("[contenteditable=true]").last()
        : page.getByPlaceholder(field)
    await input.click()
    await page.keyboard.type("Call the client")
    await page.waitForTimeout(2000)
    await expect(question(page)).toHaveCount(0)
    await page.keyboard.type(" delivery date")
    await expect(input).toBeFocused()
    await input.blur()
    await expect(question(page)).toContainText("Delete the worktree")
  })
}

test("deletes with a key pressed while the worktrees are checked again", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["login"], ["changed"]]), "List")
  await selectAll(page, 2)
  await markDone(page)
  await expect(question(page)).toBeVisible()
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await page.evaluate("window.board.worktreeCheck = 'slow'")
  await page.evaluate(COME_BACK)
  await expect(
    question(page)
      .getByRole("button", { name: "Delete worktree", exact: false })
      .last()
  ).toBeEnabled()
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByText("1 worktree deleted.")).toBeVisible()
  expect(await deleted(page)).toEqual([["login"]])
})

test("says why the worktrees could not be checked", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await page.evaluate("window.board.worktreeCheck = 'fails'")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(
    page.getByText("The worktrees could not be checked.")
  ).toBeVisible()
  await expect(page.getByText("The database is busy.")).toBeVisible()
  await expect(question(page)).toHaveCount(0)
})

test("says when nothing was left to delete", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(question(page)).toBeVisible()
  await page.evaluate(REOPEN_TASKS)
  await answer(page, "Meta+Enter")
  await expect(page.getByText("Nothing was deleted.")).toBeVisible()
})

test("explains a worktree with changes and never deletes it", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["changed"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(question(page)).toContainText("not committed")
  await expect(
    question(page).getByRole("button", { name: /^Delete worktree/ })
  ).toBeDisabled()
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await page.keyboard.press("Meta+Enter")
  await expect(question(page)).toBeVisible()
  await page.getByRole("button", { name: "Open: changed" }).click()
  expect(await page.evaluate("window.board.opened")).toEqual(["changed"])
  await answer(page, "Escape")
  expect(await deleted(page)).toEqual([])
})

test("says what was deleted and what was not", async ({ page }) => {
  await openBoard(page, withWorktrees([["first"], ["locked"]]), "List")
  await selectAll(page, 2)
  await markDone(page)
  await answer(page, "Meta+Enter")
  await expect(page.getByText("1 worktree was not deleted.")).toBeVisible()
  await expect(
    page.getByText("“locked”: The folder is in use. Deleted: “first”.")
  ).toBeVisible()
  await page.waitForTimeout(8000)
  await expect(page.getByText("1 worktree was not deleted.")).toBeVisible()
  expect(await statusOf(page, "task-2")).toBe("done")
})

async function answersForTwo(page: Page) {
  await expect.poll(() => statusOf(page, "task-3")).toBe("done")
  await expect(question(page)).toContainText("Delete the worktrees of 2 tasks?")
  await answer(page, "Meta+Enter")
  await expect.poll(() => deleted(page)).toHaveLength(1)
  expect((await deleted(page)).flat().toSorted()).toEqual(["first", "second"])
}

test("dragging several cards to the Done column asks once", async ({
  page,
}) => {
  await page.setViewportSize({ width: 2000, height: 900 })
  await openBoard(page, withWorktrees([["first"], ["second"], []]), "Board")
  await page.keyboard.press("3")
  await selectAll(page, 3)
  await dragTo(page, card(page, "Task 2"), column(page, "Done"))
  await answersForTwo(page)
})

test("dropping several cards on Done from another tab asks once", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["first"], ["second"], []]), "Board")
  await selectAll(page, 3)
  const source = await card(page, "Task 2").boundingBox()
  if (!source) throw new Error("The card is not visible.")
  await page.mouse.move(source.x + 60, source.y + 12)
  await page.mouse.down()
  await page.mouse.move(source.x + 80, source.y + 40, { steps: 5 })
  const done = await column(page, "Done").boundingBox()
  if (!done) throw new Error("The status is not visible.")
  await page.mouse.move(done.x + 40, done.y + 40, { steps: 8 })
  await page.mouse.up()
  await answersForTwo(page)
})

test("undo and redo never ask, and undo brings back the status", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await answer(page, "Escape")
  await page.keyboard.press("Meta+z")
  await expect.poll(() => statusOf(page, "task-1")).toBe("todo")
  await page.keyboard.press("Meta+Shift+z")
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await neverAsks(page)
})

test("an undo before the question cancels it", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await card(page, "Task 1").hover()
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta17")
  await page.keyboard.press("Enter")
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await page.keyboard.press("c")
  await expect(page.getByPlaceholder("Task title")).toBeVisible()
  await neverAsks(page)
  await page.evaluate(REOPEN_TASKS)
  await page.keyboard.press("Escape")
  await neverAsks(page)
})

test("tasks finished one after another share a question", async ({ page }) => {
  await openBoard(page, withWorktrees([["first"], ["second"]]), "List")
  await card(page, "Task 1").hover()
  await chooseStatus(page, "done")
  await card(page, "Task 2").hover()
  await chooseStatus(page, "done")
  await expect(question(page)).toContainText("Delete the worktrees of 2 tasks?")
  await answer(page, "Escape")
  await neverAsks(page)
})

test("a task finished while the question is open is asked about next", async ({
  page,
}) => {
  const tasks = withWorktrees([["first"], ["second"]])
  const [, second] = tasks
  if (!second) throw new Error("There is no task.")
  second.statusId = "done"
  await openBoard(page, tasks, "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect(question(page)).toContainText("“Task 1”")
  await page.evaluate("window.board.askWorktrees(['task-2'])")
  await answer(page, "Escape")
  await expect(question(page)).toContainText("“Task 2”")
  await answer(page, "Meta+Enter")
  await expect.poll(() => deleted(page)).toEqual([["second"]])
})

test("waits until another form is closed", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await expect.poll(() => statusOf(page, "task-1")).toBe("done")
  await page.keyboard.press("c")
  await page.getByPlaceholder("Task title").fill("Next")
  await neverAsks(page)
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByPlaceholder("Task title")).toBeHidden()
  await expect(question(page)).toContainText("“Task 1”")
  expect(await deleted(page)).toEqual([])
})

test("ignores a key pressed as the question appears", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await card(page, "Task 1").hover()
  await markDone(page)
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const observer = new MutationObserver(() => {
          if (!document.querySelector("[role=alertdialog]")) return
          observer.disconnect()
          window.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", metaKey: true })
          )
          resolve()
        })
        observer.observe(document.body, { childList: true, subtree: true })
      })
  )
  await page.waitForTimeout(PAUSE_AFTER_OPENING)
  await expect(question(page)).toBeVisible()
  expect(await deleted(page)).toEqual([])
})

test("a question from an alarm ignores early keys and offers no undo", async ({
  page,
}) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await page.evaluate(FINISH_TASKS)
  await page.evaluate("window.board.askWorktrees(['task-1'])")
  await page.keyboard.press("c")
  await expect(question(page)).toContainText("can't be brought back")
  await expect(question(page)).not.toContainText("undoes the move")
  await answer(page, "Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
})

test("an alarm closes and then asks in the main window", async ({ page }) => {
  await openBoard(page, withWorktrees([["login"]]), "List")
  await page.evaluate(() => {
    const alarm = {
      id: "ringing",
      taskId: "task-1",
      time: "09:00",
      date: null,
      repeatDays: 0,
      isOn: true,
      ringsAt: null,
      isSnoozed: false,
      ringingSince: new Date().toISOString(),
      createdAt: "2026-01-01T00:00:00.000Z",
    }
    localStorage.setItem("alarms", JSON.stringify([alarm]))
  })
  await page.goto("/alarm")
  await expect(
    page.getByRole("region", { name: "Ringing alarm" })
  ).toBeVisible()
  await page.waitForTimeout(LONGER_THAN_THE_CHECK)
  await page.keyboard.press("d")
  await expect
    .poll(() => page.evaluate("window.board.commands"))
    .toContain("close_alarm_panel")
  await expect
    .poll(() => page.evaluate("window.board.askedByAlarm"))
    .toEqual([["task-1"]])
})
