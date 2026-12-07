import { test as base, expect, type Locator, type Page } from "@playwright/test"

import { installBackend, seedTask } from "./board"

interface AppFixtures {
  app: Page
}

const DEFAULT_TASKS = [
  seedTask({
    id: "a",
    number: 1,
    title: "Send proposal",
    resources: [
      {
        id: "link",
        taskId: "a",
        provider: "whatsapp",
        externalId: null,
        title: "+52 81 0000 0000",
        uri: "whatsapp://send",
        externalStatus: null,
        metadata: {
          containers: [],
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
        },
      },
    ],
  }),
  seedTask({ id: "b", number: 2, title: "Review design", priority: "high" }),
  seedTask({ id: "c", number: 3, title: "Fix login", statusId: "in-progress" }),
]

const HARMLESS_RESIZE_NOTICE = "ResizeObserver loop"

export const test = base.extend<AppFixtures>({
  app: async ({ page }, provide) => {
    const errors: string[] = []
    page.on("pageerror", (error) => {
      if (!error.message.startsWith(HARMLESS_RESIZE_NOTICE)) {
        errors.push(error.message)
      }
    })
    await page.addInitScript(installBackend, DEFAULT_TASKS)
    await page.goto("/")
    await expect(
      page.getByRole("button", { name: "Send proposal" })
    ).toBeVisible()
    await provide(page)
    expect(errors).toEqual([])
  },
})

export async function dragTo(page: Page, source: Locator, target: Locator) {
  const from = await source.boundingBox()
  const to = await target.boundingBox()
  if (!from || !to) throw new Error("The elements are not visible.")
  await page.mouse.move(from.x + from.width / 2, from.y + 12)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 12,
  })
  await page.mouse.up()
}

export function column(page: Page, name: string) {
  return page.getByRole("region", { name, exact: true })
}

export function card(page: Page, title: string) {
  return page.locator("[data-task-id]").filter({ hasText: title })
}

export { expect }
