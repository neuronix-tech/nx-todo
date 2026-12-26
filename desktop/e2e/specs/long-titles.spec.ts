import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

const LONG_TITLE =
  "Prepare the meeting with Jorge about the supplier contract, the delivery dates and the open questions"
const HUGE_TITLE = `${LONG_TITLE} `.repeat(12).trim()

const WINDOWS = [
  {
    name: "main window",
    open: async (app: Page) => {
      await app.keyboard.press("c")
    },
  },
  {
    name: "quick capture",
    open: async (app: Page) => {
      if (!app.url().endsWith("/capture")) {
        await app.setViewportSize({ width: 640, height: 700 })
        await app.goto("/capture")
        await turnOffFieldSizing(app)
      }
      await app.evaluate(() => window.openCapture?.())
    },
  },
]

function title(app: Page) {
  return app.getByPlaceholder("Task title")
}

async function turnOffFieldSizing(app: Page) {
  await app.addStyleTag({
    content: "textarea { field-sizing: fixed !important }",
  })
}

function heightOf(app: Page) {
  return title(app).evaluate((element) => element.clientHeight)
}

async function expectAllLinesShown(app: Page) {
  await expect
    .poll(() =>
      title(app).evaluate(
        (element) => element.scrollHeight - element.clientHeight
      )
    )
    .toBe(0)
}

for (const { name, open } of WINDOWS) {
  test.describe(name, () => {
    test.beforeEach(async ({ app }) => {
      await turnOffFieldSizing(app)
      await open(app)
      await expect(title(app)).toBeFocused()
    })

    test("grows with the title and shrinks again", async ({ app }) => {
      const oneLine = await heightOf(app)
      await app.keyboard.type(LONG_TITLE)
      await expectAllLinesShown(app)
      expect(await heightOf(app)).toBeGreaterThanOrEqual(oneLine * 2)
      await title(app).fill("Short")
      await expect.poll(() => heightOf(app)).toBe(oneLine)
    })

    test("returns to one line for the next task", async ({ app }) => {
      const oneLine = await heightOf(app)
      await app.keyboard.type(LONG_TITLE)
      await app.keyboard.press("Meta+Shift+Enter")
      await expect(title(app)).toHaveValue("")
      await expect(title(app)).toBeFocused()
      expect(await heightOf(app)).toBe(oneLine)
    })

    test("shows a long draft in full and continues at its end", async ({
      app,
    }) => {
      await app.keyboard.type(LONG_TITLE)
      await app.keyboard.press("Escape")
      await open(app)
      await expect(title(app)).toBeFocused()
      await expectAllLinesShown(app)
      await app.keyboard.type(" today")
      await expect(title(app)).toHaveValue(`${LONG_TITLE} today`)
    })

    test("keeps the buttons in sight with a huge title", async ({ app }) => {
      await title(app).fill(HUGE_TITLE)
      await expectAllLinesShown(app)
      await expect(
        app.getByRole("button", { name: "Create task" })
      ).toBeInViewport({ ratio: 1 })
      await expect(
        app.getByRole("button", { name: "Close form" })
      ).toBeInViewport({ ratio: 1 })
      await app.keyboard.press("End")
      await app.keyboard.press("Enter")
      await expect(
        app.getByRole("textbox", { name: "Description" })
      ).toBeFocused()
    })
  })
}

test("fits the title again when the form expands", async ({ app }) => {
  await turnOffFieldSizing(app)
  await app.keyboard.press("c")
  await title(app).fill(HUGE_TITLE)
  const narrow = await heightOf(app)
  await app.keyboard.press("Meta+Shift+E")
  await expect.poll(() => heightOf(app)).toBeLessThan(narrow)
  await expectAllLinesShown(app)
  await app.keyboard.press("Meta+Shift+E")
  await expect.poll(() => heightOf(app)).toBe(narrow)
})
