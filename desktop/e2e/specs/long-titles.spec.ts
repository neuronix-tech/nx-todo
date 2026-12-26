import type { Page } from "@playwright/test"

import { card, expect, test } from "../support/app"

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

declare global {
  interface Window {
    animatedHeights?: string[]
  }
}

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

function formOf(app: Page) {
  return app.locator("form > .overflow-y-auto")
}

function formScroll(app: Page) {
  return formOf(app).evaluate((element) => element.scrollTop)
}

function scrollFormTo(app: Page, top: number) {
  return formOf(app).evaluate((element, value) => {
    element.scrollTop = value
  }, top)
}

async function hiddenBelow(app: Page) {
  const field = await title(app).boundingBox()
  const form = await formOf(app).boundingBox()
  if (!field || !form) return Infinity
  return Math.round(field.y + field.height - form.y - form.height)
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

    test("keeps its place while a huge title is edited", async ({ app }) => {
      await title(app).fill(HUGE_TITLE)
      await title(app).evaluate((element: HTMLTextAreaElement) => {
        element.setSelectionRange(700, 700)
      })
      await scrollFormTo(app, 20)
      await app.keyboard.type("abc")
      expect(await formScroll(app)).toBe(20)
    })

    test("shows the last line when scroll bars take room", async ({ app }) => {
      await app.addStyleTag({ content: "::-webkit-scrollbar { width: 15px }" })
      for (const extra of [0, 40, 80, 120, 160]) {
        await title(app).fill(HUGE_TITLE.slice(extra))
        await expectAllLinesShown(app)
      }
    })

    test("pastes lines in the middle and continues there", async ({ app }) => {
      await title(app).fill("Call about the invoice")
      await title(app).evaluate((element: HTMLTextAreaElement) => {
        element.setSelectionRange(5, 5)
        document.execCommand("insertText", false, "Jorge\n")
      })
      await app.keyboard.type("today ")
      await expectAllLinesShown(app)
      await app.keyboard.press("Meta+Enter")
      await expect
        .poll(() =>
          app.evaluate(() => window.board.tasks.map((task) => task.title))
        )
        .toContain("Call Jorge today about the invoice")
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

test("shrinks straight to the height of the title", async ({ app }) => {
  await turnOffFieldSizing(app)
  await app.keyboard.press("c")
  await app.keyboard.press("Meta+Shift+E")
  await title(app).fill(LONG_TITLE.slice(0, 84))
  const dialog = app.getByRole("dialog")
  await dialog.evaluate((element) => {
    const heights: string[] = []
    const animate = element.animate.bind(element)
    element.animate = (frames, options) => {
      heights.push(String((frames as Keyframe[]).at(-1)?.height))
      return animate(frames, options)
    }
    window.animatedHeights = heights
  })
  await app.keyboard.press("Meta+Shift+E")
  await dialog.evaluate((element) =>
    Promise.all(element.getAnimations().map((animation) => animation.finished))
  )
  const height = await dialog.evaluate(
    (element) => (element as HTMLElement).offsetHeight
  )
  expect(await app.evaluate(() => window.animatedHeights)).toEqual([
    `${height}px`,
  ])
})

test("opens a huge draft at its end", async ({ app }) => {
  await turnOffFieldSizing(app)
  await app.keyboard.press("c")
  await title(app).fill(`${HUGE_TITLE} ${HUGE_TITLE}`)
  await app.keyboard.press("Escape")
  await app.keyboard.press("c")
  await expect(title(app)).toBeFocused()
  await expect.poll(() => hiddenBelow(app)).toBeLessThanOrEqual(0)
})

test("keeps a long title beside its project icon", async ({ app }) => {
  await card(app, "Fix login").click()
  const field = app.getByRole("textbox", { name: "Title" })
  await field.fill(HUGE_TITLE)
  const project = app.getByRole("button", { name: "Project", exact: true })
  await project.click()
  await app.getByRole("option").nth(1).click()
  await expect(project).not.toHaveText("Set project")
  const edges = await field.evaluate((element) => ({
    title: element.getBoundingClientRect().right,
    page: element.closest("article")?.getBoundingClientRect().right,
    start: element.getBoundingClientRect().left,
    pageStart: element.closest("article")?.getBoundingClientRect().left ?? 0,
  }))
  expect(edges.start).toBeGreaterThan(edges.pageStart)
  expect(edges.title).toBe(edges.page)
})
