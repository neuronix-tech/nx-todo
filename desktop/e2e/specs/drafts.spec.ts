import type { Page } from "@playwright/test"

import type { Task } from "@/types/bindings/tasks"

import { expect, test } from "../support/app"

interface Saved {
  tasks: (Task & { description: string })[]
  alarms: { taskId: string }[]
}

interface FormWindow {
  name: string
  open: (app: Page) => Promise<void>
  closings: Record<string, (app: Page) => Promise<void>>
}

const PICKERS = ["Status", "Priority", "Project", "Tags", "Due date", "Alarm"]

const closeWithEscape = (app: Page) => app.keyboard.press("Escape")
const closeWithButton = (app: Page) =>
  app.getByRole("button", { name: "Close form" }).click()

const WINDOWS: FormWindow[] = [
  {
    name: "main window",
    open: async (app) => {
      await expect(title(app)).toHaveCount(0)
      await app.keyboard.press("c")
      await expect(title(app)).toBeFocused()
    },
    closings: {
      Escape: closeWithEscape,
      "the button": closeWithButton,
      "a click outside": (app) => app.mouse.click(5, 5),
    },
  },
  {
    name: "quick capture",
    open: async (app) => {
      if (!app.url().endsWith("/capture")) {
        await app.setViewportSize({ width: 640, height: 700 })
        await app.goto("/capture")
        await expect(title(app)).toBeFocused()
      }
      await app.evaluate(() => window.openCapture?.())
    },
    closings: {
      Escape: closeWithEscape,
      "the button": closeWithButton,
      "the shortcut": () => Promise.resolve(),
    },
  },
]

function title(app: Page) {
  return app.getByPlaceholder("Task title")
}

function description(app: Page) {
  return app
    .locator("form")
    .filter({ has: title(app) })
    .getByRole("textbox", { name: "Description" })
}

function picker(app: Page, name: string) {
  return app
    .locator("form")
    .filter({ has: title(app) })
    .getByRole("button", { name: new RegExp(`^${name}`) })
}

async function choose(app: Page, name: string, position: number) {
  await picker(app, name).focus()
  await app.keyboard.press("ArrowDown")
  const options = app.locator("[data-slot='popover-content'] [role='option']")
  await options.nth(position).click()
  if (name === "Tags") await app.keyboard.press("Escape")
  await expect(app.locator("[data-slot='popover-content']")).toHaveCount(0)
}

async function readPickers(app: Page) {
  const texts: (string | null)[] = []
  for (const name of [...PICKERS, "Apps"]) {
    texts.push(await picker(app, name).textContent())
  }
  return texts
}

async function addLink(app: Page) {
  await picker(app, "Apps").click()
  await app.keyboard.type("https://example.com/plan")
  await app.keyboard.press("Enter")
  await expect(app.locator("[data-slot='popover-content']")).toHaveCount(0)
}

async function isClosed(app: Page) {
  if (!app.url().endsWith("/capture")) return (await title(app).count()) === 0
  return (await app.evaluate(() => window.closings ?? 0)) > 0
}

for (const { name, open, closings } of WINDOWS) {
  test(`closes with Escape from any field in ${name}, menus first`, async ({
    app,
  }) => {
    for (const field of ["title", "description", "list", "slash menu"]) {
      await open(app)
      await app.evaluate(() => {
        window.closings = 0
      })
      if (field === "title") await title(app).focus()
      else await description(app).click()
      if (field === "slash menu") {
        await app.keyboard.type(" /")
        const blocks = app.getByRole("listbox", { name: "Insert" })
        await expect(blocks).toBeVisible()
        await app.keyboard.press("Escape")
        await expect(blocks).toHaveCount(0)
        expect(await isClosed(app)).toBe(false)
      }
      if (field === "list") {
        await picker(app, "Priority").click()
        const list = app.locator("[data-slot='popover-content']")
        await expect(list).toBeVisible()
        await app.keyboard.press("Escape")
        await expect(list).toHaveCount(0)
        expect(await isClosed(app)).toBe(false)
      }
      await app.keyboard.press("Escape")
      await expect.poll(() => isClosed(app)).toBe(true)
    }
  })

  for (const [closing, close] of Object.entries(closings)) {
    test(`keeps the whole form in ${name} after ${closing}`, async ({
      app,
    }) => {
      await open(app)
      const untouched = await readPickers(app)
      await app.keyboard.type("Half a ti")
      await description(app).click()
      await app.keyboard.type("Some **detail**")
      for (const field of PICKERS) {
        await choose(app, field, ["Status", "Tags"].includes(field) ? 0 : 1)
      }
      await addLink(app)
      const chosen = await readPickers(app)
      for (const [index, text] of chosen.entries()) {
        expect(text).not.toBe(untouched[index])
      }

      for (let time = 0; time < 2; time += 1) {
        await close(app)
        await open(app)
        await expect(title(app)).toHaveValue("Half a ti")
        await expect(description(app)).toHaveText("Some detail")
        expect(await readPickers(app)).toEqual(chosen)
      }

      await title(app).focus()
      await app.keyboard.press("Meta+ArrowRight")
      await app.keyboard.type("tle")
      await app.keyboard.press("Meta+Enter")
      const readTask = () =>
        app.evaluate<Saved>("window.board").then(({ tasks, alarms }) => {
          const task = tasks.find(
            (candidate) => candidate.title === "Half a title"
          )
          return {
            description: task?.description,
            tags: task?.tagIds.length,
            hasDueDate: Boolean(task?.dueDate),
            hasProject: Boolean(task?.projectId),
            links: task?.resources.length,
            alarms: alarms.filter(({ taskId }) => taskId === task?.id).length,
          }
        })
      await expect.poll(readTask).toEqual({
        description: "Some **detail**",
        tags: 1,
        hasDueDate: true,
        hasProject: true,
        links: 1,
        alarms: 1,
      })

      await open(app)
      await expect(title(app)).toHaveValue("")
      expect(await readPickers(app)).toEqual(untouched)
    })
  }

  test(`keeps one chosen value without any text in ${name}`, async ({
    app,
  }) => {
    await open(app)
    for (const field of ["Priority", "Alarm"]) await choose(app, field, 1)
    const chosen = await readPickers(app)
    await app.keyboard.press("Escape")
    await open(app)
    expect(await readPickers(app)).toEqual(chosen)
  })

  test(`goes on typing where the title ended in ${name}`, async ({ app }) => {
    await open(app)
    await app.keyboard.type("Call the ")
    await app.keyboard.press("Escape")
    await open(app)
    await app.keyboard.type("bank")
    await expect(title(app)).toHaveValue("Call the bank")
  })
}
