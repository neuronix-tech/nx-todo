import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

function list(app: Page) {
  return app.getByRole("textbox", { name: "Focus list" })
}

function tasks(app: Page) {
  return app.getByRole("listbox", { name: "Tag a task" })
}

function saved(app: Page) {
  return app.evaluate(() => localStorage.getItem("focusList"))
}

async function openWith(app: Page, text: string) {
  await app.evaluate((value) => localStorage.setItem("focusList", value), text)
  await app.goto("/focus")
  await expect(list(app)).toBeFocused()
}

test.beforeEach(async ({ app }) => {
  await app.setViewportSize({ width: 440, height: 700 })
  await app.goto("/focus")
  await expect(list(app)).toBeFocused()
})

test("writes a checklist that is there the next time", async ({ app }) => {
  await app.keyboard.type("[] Ship the release")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Write the notes")
  await app.keyboard.press("Meta+Shift+Enter")
  const text = "- [ ] Ship the release\n- [x] Write the notes"
  await expect.poll(() => saved(app)).toBe(text)
  await app.reload()
  await expect(app.getByRole("checkbox")).toHaveCount(2)
  await expect(app.getByRole("checkbox").last()).toBeChecked()
})

test("turns a line into a checklist and checks it with the keyboard", async ({
  app,
}) => {
  await app.keyboard.type("Ship")
  await app.keyboard.press("Meta+Shift+Enter")
  await expect.poll(() => saved(app)).toBe("- [ ] Ship")
  await app.keyboard.press("Meta+Shift+Enter")
  await expect.poll(() => saved(app)).toBe("- [x] Ship")
})

test("tags a task by its name and opens it with the keyboard", async ({
  app,
}) => {
  await app.keyboard.type("Now @fix log")
  await expect(tasks(app).getByRole("option")).toHaveCount(1)
  await app.keyboard.press("Enter")
  await app.keyboard.type("today")
  await expect
    .poll(() => saved(app))
    .toBe("Now [Fix login](nx-todo:task/c) today")
  await app.keyboard.press("Meta+Enter")
  expect(await app.evaluate("window.board.opened")).toEqual(["c"])
})

test("opens a tagged task with a click", async ({ app }) => {
  await openWith(app, "[Old name](nx-todo:task/b)")
  await app.getByRole("link", { name: "Review design" }).click()
  expect(await app.evaluate("window.board.opened")).toEqual(["b"])
})

test("keeps the name of a deleted task and does not open it", async ({
  app,
}) => {
  await openWith(app, "[Gone](nx-todo:task/z)")
  await app.getByRole("link", { name: "Gone" }).click({ force: true })
  await list(app).focus()
  await app.keyboard.press("Meta+Enter")
  expect(await app.evaluate("window.board.opened")).toEqual([])
})

test("opens the tagged task before the cursor", async ({ app }) => {
  await openWith(app, "[One](nx-todo:task/c) and [Two](nx-todo:task/b) today")
  await app.keyboard.press("Meta+Enter")
  expect(await app.evaluate("window.board.opened")).toEqual(["b"])
})

test("leaves an @ that names no task as text", async ({ app }) => {
  await app.keyboard.type("Call Ana @ 1")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Ask @someone about lunch")
  await expect
    .poll(() => saved(app))
    .toBe("Call Ana @ 1\n\nAsk @someone about lunch")
  await expect
    .poll(() => app.evaluate(() => window.clickableHeight ?? 700))
    .toBeLessThan(700)
  await app.keyboard.press("Escape")
  await expect.poll(() => app.evaluate(() => window.closings)).toBe(1)
})

for (const text of ["Ask @someone", "Ask @fix"]) {
  test(`does not open a menu for "${text}" when it opens`, async ({ app }) => {
    await openWith(app, text)
    await app.keyboard.press("Enter")
    await app.keyboard.type("Next")
    await expect.poll(() => saved(app)).toBe(`${text}\n\nNext`)
    await app.keyboard.press("Escape")
    await expect.poll(() => app.evaluate(() => window.closings)).toBe(1)
  })
}

test("closes the list of tasks first and the window after", async ({ app }) => {
  await app.keyboard.type("@")
  await expect(tasks(app)).toBeVisible()
  await app.keyboard.press("Escape")
  await expect(tasks(app)).toHaveCount(0)
  expect(await app.evaluate(() => window.closings)).toBeUndefined()
  await app.keyboard.press("Escape")
  await expect.poll(() => app.evaluate(() => window.closings)).toBe(1)
})

test("keeps the cursor where it was when it opens again", async ({ app }) => {
  await app.keyboard.type("One three")
  for (let step = 0; step < 5; step += 1) {
    await app.keyboard.press("ArrowLeft")
  }
  await app.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    window.openFocus?.()
  })
  await expect(list(app)).toBeFocused()
  await app.keyboard.type("two ")
  await expect.poll(() => saved(app)).toBe("One two three")
})

test("scrolls a long list inside the window", async ({ app }) => {
  const lines = Array.from({ length: 60 }, (_, index) => `- Line ${index}`)
  await openWith(app, lines.join("\n"))
  await expect(app.getByText("Line 59")).toBeInViewport()
  await expect(app.getByRole("button", { name: "Close list" })).toBeInViewport()
  await expect(app.getByText("Open task")).toBeInViewport({ ratio: 1 })
})

test("opens from the command palette with its code", async ({ app }) => {
  await app.setViewportSize({ width: 1440, height: 900 })
  await app.goto("/")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("FO00")
  await expect(app.getByRole("option", { name: /Focus list/ })).toContainText(
    "⌃⇧Space"
  )
  await app.keyboard.press("Enter")
  await expect
    .poll(() =>
      app.evaluate<boolean>("window.board.commands.includes('show_focus_list')")
    )
    .toBe(true)
})

test("opens from the top bar on every page", async ({ app }) => {
  await app.setViewportSize({ width: 900, height: 700 })
  for (const page of ["/", "/settings"]) {
    await app.goto(page)
    const button = app.getByRole("button", {
      name: "Focus list",
      exact: true,
    })
    await button.hover()
    await expect(app.getByText("Open focus list")).toContainText("⌃⇧Space")
    await button.click()
    await expect
      .poll(() =>
        app.evaluate<boolean>(
          "window.board.commands.includes('show_focus_list')"
        )
      )
      .toBe(true)
  }
})
