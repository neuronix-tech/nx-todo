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
        isProperty: false,
        endedAt: null,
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
  await page.evaluate(
    () =>
      new Promise((drawn) =>
        requestAnimationFrame(() => requestAnimationFrame(drawn))
      )
  )
  await page.mouse.up()
}

export function column(page: Page, name: string) {
  return page.getByRole("region", { name, exact: true })
}

export function card(page: Page, title: string) {
  return page.locator("[data-task-id]").filter({ hasText: title })
}

export { expect }

const PIXEL =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

async function imageTransfer(page: Page) {
  return page.evaluateHandle((data) => {
    const transfer = new DataTransfer()
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
    transfer.items.add(new File([bytes], "shot.png", { type: "image/png" }))
    return transfer
  }, PIXEL)
}

async function pointIn(target: Locator, edge: "top" | "bottom") {
  const box = await target.boundingBox()
  if (!box) throw new Error("The text is not visible.")
  const offset = Math.min(4, box.height / 4)
  return {
    clientX: box.x + 20,
    clientY: edge === "top" ? box.y + offset : box.y + box.height - offset,
  }
}

export async function dragImageOver(
  page: Page,
  target: Locator,
  edge: "top" | "bottom" = "bottom"
) {
  const dataTransfer = await imageTransfer(page)
  await target.dispatchEvent("dragover", {
    dataTransfer,
    ...(await pointIn(target, edge)),
  })
}

export async function dropImage(
  page: Page,
  target: Locator,
  edge: "top" | "bottom" = "bottom"
) {
  const dataTransfer = await imageTransfer(page)
  await target.dispatchEvent("drop", {
    dataTransfer,
    ...(await pointIn(target, edge)),
  })
}
