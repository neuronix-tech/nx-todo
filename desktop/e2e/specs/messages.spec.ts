import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"
import { tell } from "../support/tell"

interface Sent {
  target: { label: string }
  event: string
  payload: { id: string; title: string; action?: string }
}

function sent(app: Page) {
  return app.evaluate<Sent[]>("window.board.sent")
}

function commands(app: Page) {
  return app.evaluate<string[]>("window.board.commands")
}

test.describe("quick capture", () => {
  test.beforeEach(async ({ app }) => {
    await app.setViewportSize({ width: 640, height: 700 })
    await app.goto("/capture")
    await expect(app.getByRole("textbox", { name: "Title" })).toBeFocused()
    await app.keyboard.type("Buy milk")
  })

  for (const way of ["⌘Enter", "the button"]) {
    test(`says the task was created with ${way}`, async ({ app }) => {
      if (way === "⌘Enter") await app.keyboard.press("Meta+Enter")
      else await app.getByRole("button", { name: "Create task" }).click()
      await expect.poll(async () => (await sent(app)).length).toBe(1)
      const [message] = await sent(app)
      expect(message).toMatchObject({
        target: { label: "messages" },
        event: "message-sent",
        payload: { title: "Task created.", type: "success", action: "Open" },
      })
      await expect(app.getByText("Task created.")).toHaveCount(0)
      await tell(app, "message-pressed", message?.payload.id)
      await expect
        .poll(() => app.evaluate<string[]>("window.board.opened"))
        .toHaveLength(1)
      expect((await sent(app)).at(-1)).toMatchObject({
        event: "message-withdrawn",
        payload: message?.payload.id,
      })
    })
  }

  test("says that the alarm was set too", async ({ app }) => {
    await app.getByRole("button", { name: "Alarm" }).focus()
    await app.keyboard.press("ArrowDown")
    await app.keyboard.type("tomorrow 7am")
    await app.keyboard.press("Enter")
    await app.keyboard.press("Meta+Enter")
    await expect
      .poll(async () => (await sent(app)).map(({ payload }) => payload.title))
      .toEqual(["Alarm set.", "Task created."])
  })
})

test.describe("the messages window", () => {
  const message = {
    id: "first",
    title: "Task created.",
    type: "success",
    action: "Open",
  }

  test.beforeEach(async ({ app }) => {
    await app.setViewportSize({ width: 416, height: 520 })
    await app.goto("/messages")
    await expect.poll(() => commands(app)).toContain("hide_messages")
  })

  test("shows while there is a message and hides after it", async ({ app }) => {
    await tell(app, "message-sent", message)
    await expect(app.getByText("Task created.")).toBeVisible()
    await expect.poll(() => commands(app)).toContain("show_messages")
    await app.getByRole("button", { name: "Open" }).click()
    await expect
      .poll(async () => (await sent(app)).at(-1))
      .toMatchObject({
        target: { label: "capture" },
        event: "message-pressed",
        payload: "first",
      })
    await tell(app, "message-withdrawn", "first")
    await expect(app.getByText("Task created.")).toHaveCount(0)
    await expect
      .poll(async () => (await commands(app)).at(-1))
      .toMatch(/hide_messages|set_clickable_height/)
  })

  test("goes away on its own", async ({ app }) => {
    await tell(app, "message-sent", message)
    await expect(app.getByText("Task created.")).toBeVisible()
    await expect(app.getByText("Task created.")).toHaveCount(0, {
      timeout: 8000,
    })
    expect((await sent(app)).at(-1)).toMatchObject({ event: "message-closed" })
  })

  test("stays while the mouse is over it", async ({ app }) => {
    await tell(app, "message-sent", message)
    await expect(app.getByText("Task created.")).toBeVisible()
    await tell(app, "mouse-over-panel", true)
    await app.waitForTimeout(6500)
    await expect(app.getByText("Task created.")).toBeVisible()
    await tell(app, "mouse-over-panel", false)
    await expect(app.getByText("Task created.")).toHaveCount(0, {
      timeout: 8000,
    })
  })

  test("takes clicks only on the messages", async ({ app }) => {
    const height = () => app.evaluate<number>("window.clickableHeight ?? 0")
    await tell(app, "message-sent", message)
    const toast = app.locator("[data-slot='toast']")
    await expect
      .poll(
        async () =>
          (await height()) - ((await toast.boundingBox())?.height ?? 0)
      )
      .toBeCloseTo(16, 0)
    const one = await height()
    await tell(app, "message-sent", { ...message, id: "second" })
    await expect.poll(height).toBe(one + 12)
    await toast.first().hover()
    await expect.poll(height).toBeGreaterThan(one * 1.7)
  })
})
