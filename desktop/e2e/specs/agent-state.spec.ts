import { expect, test, type Page } from "@playwright/test"

import { card } from "../support/app"
import { installBackend, seedTask } from "../support/board"

function worktree(taskId: string, agentState: string) {
  return {
    id: `worktree-${taskId}`,
    taskId,
    provider: "orca",
    externalId: `worktree-${taskId}`,
    title: "nx-todo",
    uri: "orca://worktree",
    externalStatus: null,
    metadata: {
      containers: [],
      name: null,
      repository: "nx-todo",
      remote: null,
      branch: "main",
      linkedIssue: null,
      path: null,
      agentState,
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

const TASKS = [
  seedTask({
    id: "a",
    number: 1,
    title: "Fix login",
    resources: [worktree("a", "working")],
  }),
  seedTask({
    id: "b",
    number: 2,
    title: "Review design",
    position: 2,
    resources: [worktree("b", "done")],
  }),
  seedTask({
    id: "c",
    number: 3,
    title: "Send proposal",
    position: 3,
    resources: [worktree("c", "waiting")],
  }),
]

async function openBoard(page: Page) {
  await page.addInitScript(installBackend, TASKS)
  await page.goto("/")
  await expect(page.getByRole("button", { name: "Fix login" })).toBeVisible()
}

function waves(page: Page) {
  return page.locator("[data-slot=dot-wave]")
}

test("shows a dot wave while an agent works", async ({ page }) => {
  await openBoard(page)
  const working = card(page, "Fix login").locator("[data-slot=dot-wave]")
  await expect(working).toBeVisible()
  await expect(working.locator("span").first()).toHaveCSS(
    "animation-name",
    "dot-wave"
  )
  await expect(working.locator("span")).toHaveCount(9)
  await expect(working).toHaveAttribute("aria-hidden", "true")
  await expect(waves(page)).toHaveCount(1)
  await expect(
    card(page, "Fix login").getByRole("button", {
      name: "Open Orca · nx-todo · Agent working",
    })
  ).toBeVisible()
})

test("shows an icon when the agent finished or needs you", async ({ page }) => {
  await openBoard(page)
  const finished = card(page, "Review design")
  await expect(finished.locator("[data-slot=dot-wave]")).toHaveCount(0)
  await expect(finished.locator("svg.tabler-icon-circle-check")).toBeVisible()
  const waiting = card(page, "Send proposal")
  await expect(waiting.locator("[data-slot=dot-wave]")).toHaveCount(0)
  await expect(waiting.locator("svg.tabler-icon-alert-circle")).toBeVisible()
  await expect(page.locator(".animate-pulse")).toHaveCount(0)
})

test("shows the dot wave next to the state on the task page", async ({
  page,
}) => {
  await openBoard(page)
  await page.getByRole("button", { name: "Fix login" }).click()
  const mark = page
    .getByRole("button", { name: "nx-todo Agent working" })
    .locator("[data-slot=dot-wave]")
  await expect(mark).toBeVisible()
  await expect(mark.locator("span").last()).toHaveCSS(
    "animation-name",
    "dot-wave"
  )
})
