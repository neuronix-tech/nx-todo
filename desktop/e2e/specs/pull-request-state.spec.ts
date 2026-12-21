import { expect, test, type Page } from "@playwright/test"

import { card } from "../support/app"
import { installBackend, seedTask } from "../support/board"

interface PullRequestChange {
  statusLabel?: string
  statusKind?: string
  checks?: string | null
  review?: string | null
  hasConflicts?: boolean
}

function pullRequest(
  taskId: string,
  number: number,
  change: PullRequestChange
) {
  return {
    id: `pull-request-${taskId}`,
    taskId,
    provider: "github",
    externalId: `acme/app#${number}`,
    title: `app#${number}`,
    uri: `https://github.com/acme/app/pull/${number}`,
    externalStatus: change.statusLabel ?? "Open",
    metadata: {
      containers: ["acme/app"],
      name: null,
      repository: "app",
      remote: null,
      branch: `branch-${taskId}`,
      linkedIssue: null,
      path: null,
      agentState: null,
      agentTitle: null,
      agentMessage: null,
      comment: null,
      statusLabel: change.statusLabel ?? "Open",
      statusKind: change.statusKind ?? "open",
      checks: change.checks ?? null,
      review: change.review ?? null,
      hasConflicts: change.hasConflicts ?? false,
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
    resources: [pullRequest("a", 11, { checks: "failure" })],
  }),
  seedTask({
    id: "b",
    number: 2,
    title: "Export invoices",
    position: 2,
    resources: [pullRequest("b", 12, { checks: "pending" })],
  }),
  seedTask({
    id: "c",
    number: 3,
    title: "Send proposal",
    position: 3,
    resources: [
      pullRequest("c", 13, { checks: "success", review: "approved" }),
    ],
  }),
  seedTask({
    id: "d",
    number: 4,
    title: "Rename columns",
    position: 4,
    resources: [
      pullRequest("d", 14, {
        statusLabel: "Merged",
        statusKind: "merged",
        hasConflicts: true,
      }),
    ],
  }),
]

async function openBoard(page: Page) {
  await page.addInitScript(installBackend, TASKS)
  await page.goto("/")
  await expect(page.getByRole("button", { name: "Fix login" })).toBeVisible()
}

test("each card says what is happening with its pull request", async ({
  page,
}) => {
  await openBoard(page)
  const states: [string, string][] = [
    ["Fix login", "app#11 · Checks failing"],
    ["Export invoices", "app#12 · Checks running"],
    ["Send proposal", "app#13 · Approved"],
    ["Rename columns", "app#14 · Merged"],
  ]
  for (const [title, state] of states) {
    await expect(
      card(page, title).getByRole("button", { name: `Open GitHub · ${state}` })
    ).toBeVisible()
  }
})

test("each pull request shows the icon and colour of its lifecycle", async ({
  page,
}) => {
  await openBoard(page)
  const icons: [string, string, string][] = [
    ["Fix login", "git-pull-request", "text-emerald-600!"],
    ["Rename columns", "git-merge", "text-violet-600!"],
  ]
  for (const [title, icon, tone] of icons) {
    const glyph = card(page, title).locator(`svg.tabler-icon-${icon}`)
    await expect(glyph).toBeVisible()
    await expect(glyph).toHaveClass(new RegExp(tone.replace("!", "\\!")))
  }
  await expect(
    page.locator("[data-task-id] svg.tabler-icon-brand-github")
  ).toHaveCount(0)
  await expect(
    card(page, "Rename columns").locator("[data-slot=state-icon]")
  ).toHaveCount(0)
})

test("a second icon says what needs attention", async ({ page }) => {
  await openBoard(page)
  await expect(
    card(page, "Fix login").locator("svg.tabler-icon-x")
  ).toBeVisible()
  await expect(
    card(page, "Send proposal").locator("svg.tabler-icon-check")
  ).toBeVisible()
  await expect(
    page.locator("[data-task-id] [data-slot=state-icon]")
  ).toHaveCount(2)
})

test("only running checks move", async ({ page }) => {
  await openBoard(page)
  await expect(page.locator("[data-slot=dot-wave]")).toHaveCount(1)
  await expect(
    card(page, "Export invoices").locator("[data-slot=dot-wave]")
  ).toBeVisible()
})

test("the task page names the state of the pull request", async ({ page }) => {
  await openBoard(page)
  await page.getByRole("button", { name: "Fix login" }).click()
  await expect(
    page.getByRole("button", { name: "app#11 app Checks failing" })
  ).toBeVisible()
})
