import type { Page } from "@playwright/test"

import { card, dragImageOver, dropImage, expect, test } from "../support/app"

const TEXT = "First paragraph here\n\nSecond paragraph there\n\n- One\n- Two"

function description(app: Page) {
  return app.getByRole("textbox", { name: "Description" })
}

function savedText(app: Page) {
  return app.evaluate("window.board.texts.b?.description")
}

function selectedText(app: Page) {
  return app.evaluate("window.getSelection().toString()")
}

async function openWithText(app: Page, text: string) {
  await app.evaluate((value) => {
    Object.assign(window, {
      board: Object.assign(Reflect.get(window, "board"), {
        texts: {
          b: { description: value, notes: "", otherDescription: null },
        },
      }),
    })
  }, text)
  await card(app, "Review design").click()
  await expect(description(app)).toBeVisible()
}

function selectWord(app: Page, paragraph: string, x: number) {
  return description(app)
    .getByText(paragraph)
    .dblclick({ position: { x, y: 10 } })
}

async function dragOver(app: Page, from: string, to: string) {
  const start = await description(app).getByText(from).boundingBox()
  const end = await description(app).getByText(to).boundingBox()
  if (!start || !end) throw new Error("The text is not visible.")
  await app.mouse.move(start.x + 1, start.y + start.height / 2)
  await app.mouse.down()
  await app.mouse.move(end.x + 120, end.y + end.height / 2, { steps: 10 })
  await app.mouse.up()
}

test("writes a description with the menu and saves it as markdown", async ({
  app,
}) => {
  await openWithText(app, "")
  await description(app).click()
  await app.keyboard.type("/head")
  await app.getByRole("option", { name: "Heading 2" }).hover()
  await app.getByRole("option", { name: "Heading 1" }).hover()
  await app.keyboard.press("Enter")
  await app.keyboard.type("Plan")
  await app.keyboard.press("Enter")
  await app.keyboard.type("[] Call Ana")
  await app.keyboard.press("Enter")
  await app.keyboard.type("Send it")
  await expect
    .poll(() => savedText(app))
    .toBe("# Plan\n\n- [ ] Call Ana\n- [ ] Send it")
})

test("keeps a selection made with the mouse while it saves", async ({
  app,
}) => {
  await openWithText(app, TEXT)
  await description(app).getByText("Two").click()
  await app.keyboard.type("!")
  await dragOver(app, "First paragraph here", "Second paragraph there")
  const selected = await selectedText(app)
  expect(selected).toContain("First paragraph here")
  expect(selected).toContain("Second")
  await expect.poll(() => savedText(app)).toContain("!")
  await app.waitForTimeout(300)
  expect(await selectedText(app)).toBe(selected)
})

test("formats the selected word and keeps it selected", async ({ app }) => {
  await openWithText(app, TEXT)
  await selectWord(app, "First paragraph here", 60)
  expect(await selectedText(app)).toBe("paragraph")
  await app.getByRole("button", { name: "Bold" }).click()
  expect(await selectedText(app)).toBe("paragraph")
  await app.getByRole("button", { name: "Italic" }).click()
  expect(await selectedText(app)).toBe("paragraph")
  await expect.poll(() => savedText(app)).toContain("***paragraph***")
})

test("never moves the cursor while typing through several saves", async ({
  app,
}) => {
  await openWithText(app, TEXT)
  await description(app)
    .getByText("First paragraph here")
    .click({ position: { x: 1, y: 10 } })
  const sentence = "one two three four five six seven eight nine ten "
  await app.keyboard.type(sentence, { delay: 60 })
  await expect
    .poll(() => savedText(app))
    .toContain(`${sentence}First paragraph here`)
})

test("adds a link to the selection", async ({ app }) => {
  await openWithText(app, TEXT)
  await selectWord(app, "Second paragraph there", 80)
  await app.getByRole("button", { name: "Link", exact: true }).click()
  await app.keyboard.type("acme.com")
  await app.keyboard.press("Enter")
  await expect
    .poll(() => savedText(app))
    .toContain("[paragraph](https://acme.com)")
})

test("opening and leaving a task never rewrites its text", async ({ app }) => {
  await openWithText(app, "* Star list\n* Second\n\n10) Odd number")
  await description(app).click()
  await app.keyboard.press("Escape")
  await app.keyboard.press("Escape")
  await expect(description(app)).toHaveCount(0)
  expect(await app.evaluate("window.board.commands")).not.toContain(
    "change_tasks"
  )
})

test("saves what was typed right before leaving", async ({ app }) => {
  await openWithText(app, "")
  await description(app).click()
  await app.keyboard.type("Last words")
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("Send proposal")
  await app.keyboard.press("Enter")
  await expect(app.getByRole("textbox", { name: "Title" })).toHaveValue(
    "Send proposal"
  )
  await expect.poll(() => savedText(app)).toBe("Last words")
})

test("replaces everything after selecting all", async ({ app }) => {
  await openWithText(app, TEXT)
  await description(app).click()
  await app.keyboard.press("ControlOrMeta+a")
  await app.keyboard.type("New")
  await expect.poll(() => savedText(app)).toBe("New")
})

test("puts the cursor where it is clicked after leaving the text", async ({
  app,
}) => {
  await openWithText(app, TEXT)
  const first = description(app).getByText("First paragraph here")
  await first.click()
  await app.keyboard.press("Escape")
  await first.click({ position: { x: 1, y: 10 } })
  await app.keyboard.type("Start ")
  await app.keyboard.press("Escape")
  await description(app).getByText("Two").click()
  await app.keyboard.type(" end")
  await expect
    .poll(() => savedText(app))
    .toBe(
      "Start First paragraph here\n\nSecond paragraph there\n\n- One\n- Two end"
    )
})

test("typing into a text that starts with an image keeps the image", async ({
  app,
}) => {
  const image = "![Screen](https://uploads.linear.app/a)"
  await openWithText(app, `${image}\n\nAfter`)
  await app.getByRole("textbox", { name: "Title" }).focus()
  await app.keyboard.press("Enter")
  await app.keyboard.type("Hello ")
  await expect.poll(() => savedText(app)).toContain("Hello")
  expect(await savedText(app)).toContain(image)
})

test("adds an image dropped on the description of a task", async ({ app }) => {
  await openWithText(app, "Before")
  await dropImage(app, description(app))
  await expect(
    description(app).getByRole("button", { name: "shot.png" })
  ).toBeVisible()
  await expect
    .poll(() => savedText(app))
    .toBe("Before\n\n![shot.png](nx-image:dropped)")
})

test("adds an image between the paragraphs where it is dropped", async ({
  app,
}) => {
  await openWithText(app, "First line\n\nSecond line")
  const second = description(app).getByText("Second line")
  await dragImageOver(app, second, "top")
  await expect(description(app).locator(".image-drop-line")).toBeVisible()
  await dropImage(app, second, "top")
  await expect(description(app).locator(".image-drop-line")).toHaveCount(0)
  await expect
    .poll(() => savedText(app))
    .toBe("First line\n\n![shot.png](nx-image:dropped)\n\nSecond line")
})
