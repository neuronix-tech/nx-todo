import { card, column, expect } from "../support/app"
import { installBackend, seedTask } from "../support/board"
import { openBoard, rows, selected, test } from "../support/rows"

const DAY_MS = 86_400_000

function finished(id: string, title: string, days: number) {
  return seedTask({
    id,
    title,
    statusId: "done",
    completedAt: new Date(Date.now() - days * DAY_MS).toISOString(),
  })
}

const TASKS = [
  ...rows(1),
  finished("week", "Four days ago", 4),
  finished("today", "Today", 0),
  finished("old", "Two weeks ago", 14),
]

test("shows the recent finished tasks first and links to the older ones", async ({
  page,
}) => {
  await openBoard(page, TASKS, "List")
  await page.keyboard.press("3")
  const done = column(page, "Done")
  await expect(done).toContainText("Recent first")
  expect(
    await done
      .locator("[data-task-id]")
      .evaluateAll((tasks) =>
        tasks.map((task) => task.getAttribute("data-task-id"))
      )
  ).toEqual(["today", "week"])
  await done.getByRole("button", { name: "1 older task" }).click()
  await expect(card(page, "Two weeks ago")).toBeVisible()
})

test("changes the limit from a transaction", async ({ page }) => {
  await openBoard(page, TASKS, "Board")
  await page.keyboard.press("3")
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("vi53")
  await page.keyboard.press("Enter")
  await expect(card(page, "Two weeks ago")).toBeVisible()
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("vi54")
  await page.keyboard.press("Enter")
  await expect(card(page, "Four days ago")).toHaveCount(0)
})

test("a search that only finds old tasks says where they are", async ({
  page,
}) => {
  await openBoard(page, TASKS, "List")
  await page.keyboard.press("3")
  await page.keyboard.press("Meta+f")
  await page.keyboard.type("Two weeks")
  await page.getByRole("button", { name: "1 older task" }).click()
  await expect(card(page, "Two weeks ago")).toBeVisible()
})

test("an old task is always found in the search of everything", async ({
  page,
}) => {
  await openBoard(page, TASKS, "List")
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("Two weeks ago")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox", { name: "Description" })).toBeVisible()
})

const FINISHED_WORK = rows(3, { finishedWork: { openItem: null } })

test("reviews the merged tasks with a deleted worktree and marks them done", async ({
  page,
}) => {
  await openBoard(
    page,
    [...FINISHED_WORK, seedTask({ title: "Other" })],
    "List"
  )
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta24")
  await page.keyboard.press("Enter")
  await expect(card(page, "Other")).toHaveCount(0)
  expect(await selected(page)).toHaveLength(3)
  await page.keyboard.press("Meta+Enter")
  await expect(page.getByText("Nothing to review")).toBeVisible()
  await page.keyboard.press("Meta+1")
  await page.keyboard.press("3")
  await expect(column(page, "Done").locator("[data-task-id]")).toHaveCount(3)
})

test("reviews them from one of their pages without selecting another list", async ({
  page,
}) => {
  await openBoard(
    page,
    [...FINISHED_WORK, seedTask({ title: "Other" })],
    "List"
  )
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta24")
  await page.keyboard.press("Enter")
  await expect(card(page, "Other")).toHaveCount(0)
  await page.keyboard.press("Escape")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox", { name: "Description" })).toBeVisible()
  await page.keyboard.press("Meta+k")
  await page.keyboard.type("ta24")
  await page.keyboard.press("Enter")
  await expect.poll(() => selected(page)).toHaveLength(3)
  await page.keyboard.press("Meta+1")
  await expect(card(page, "Other")).toBeVisible()
  expect(await selected(page)).toHaveLength(0)
})

test("says that a worktree was deleted and does not open it", async ({
  page,
}) => {
  const [task] = FINISHED_WORK
  if (!task) throw new Error("There are no tasks.")
  await page.addInitScript(installBackend, [
    {
      ...task,
      finishedWork: { openItem: "ENG-7" },
      resources: [deletedWorktree(task.id)],
    },
  ])
  await page.goto("/")
  await expect(card(page, "Task 1")).toContainText("fix-login")
  await expect(
    card(page, "Task 1").getByRole("button", { name: /^Open/ })
  ).toHaveCount(0)
  await card(page, "Task 1").click()
  await expect(page.getByText("Worktree deleted")).toBeVisible()
  await expect(page.getByRole("button", { name: /fix-login/ })).toBeDisabled()
})

test("an automatic move to Done can be undone", async ({ page }) => {
  await openBoard(page, rows(1), "Board")
  await page.evaluate("window.board.finishTask('task-1')")
  await expect(
    page.getByText("Merged and its worktree deleted. Moved to Done.")
  ).toBeVisible()
  await expect(card(page, "Task 1")).toHaveCount(0)
  await page.getByRole("button", { name: "Undo" }).click()
  await expect(column(page, "To do")).toContainText("Task 1")
})

function deletedWorktree(taskId: string) {
  return {
    id: "worktree",
    taskId,
    provider: "orca",
    externalId: "worktree",
    title: "fix-login",
    uri: "orca://worktree",
    externalStatus: null,
    metadata: {
      containers: [],
      name: null,
      repository: null,
      remote: null,
      branch: null,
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
    endedAt: "2026-01-01T00:00:00.000Z",
    isProperty: false,
  }
}
