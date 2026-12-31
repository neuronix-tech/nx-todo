import type { Page } from "@playwright/test"

import { expect, test } from "../support/app"

const PICKERS = [
  "Status",
  "Priority",
  "Project",
  "Tags",
  "Due date",
  "Alarm",
  "Apps",
]

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]

const FORMS = [
  {
    name: "the new task dialog",
    open: async (app: Page) => app.keyboard.press("c"),
  },
  {
    name: "quick capture",
    open: async (app: Page) => {
      await app.setViewportSize({ width: 640, height: 700 })
      await app.goto("/capture")
    },
  },
]

function title(app: Page) {
  return app.getByRole("textbox", { name: "Title" })
}

function openPicker(app: Page) {
  return app.locator("[data-slot='popover-content']")
}

function created(app: Page) {
  return app.evaluate<number>(
    "window.board.commands.filter((name) => name === 'create_task').length"
  )
}

async function hold(app: Page, keys: string) {
  const parts = keys.split("+")
  const key = parts.pop() ?? ""
  for (const part of parts) await app.keyboard.down(part)
  for (let press = 0; press < 5; press += 1) await app.keyboard.down(key)
  await app.keyboard.up(key)
  for (const part of parts) await app.keyboard.up(part)
}

for (const { name, open } of FORMS) {
  test.describe(name, () => {
    test.beforeEach(async ({ app }) => {
      await open(app)
      await expect(title(app)).toBeFocused()
      await app.keyboard.type("Water the plants")
    })

    for (const picker of PICKERS) {
      test(`⌘Enter in ${picker} never creates the task`, async ({ app }) => {
        const trigger = app.getByRole("button", {
          name: new RegExp(`^${picker}`),
        })
        await trigger.focus()
        await app.keyboard.press("ArrowDown")
        await app.keyboard.press("Meta+Enter")
        await app.keyboard.press("Escape")
        await expect(title(app)).toHaveValue("Water the plants")
        expect(await created(app)).toBe(0)
      })
    }

    test("holding ⌘Enter in the alarm list only sets the alarm", async ({
      app,
    }) => {
      const alarm = app.getByRole("button", { name: /^Alarm/ })
      await alarm.focus()
      await app.keyboard.press("ArrowDown")
      await app.keyboard.type("tomorrow 7am")
      await hold(app, "Meta+Enter")
      await expect(alarm).toContainText("7:00 AM")
      await expect(openPicker(app)).toHaveCount(0)
      await expect(title(app)).toHaveValue("Water the plants")
      expect(await created(app)).toBe(0)
    })

    test("holding Enter in the alarm list sets the alarm once", async ({
      app,
    }) => {
      const alarm = app.getByRole("button", { name: /^Alarm/ })
      await alarm.focus()
      await app.keyboard.press("ArrowDown")
      await app.keyboard.type("tomorrow 7am")
      await hold(app, "Enter")
      await expect(alarm).toContainText("7:00 AM")
      await expect(openPicker(app)).toHaveCount(0)
      expect(await created(app)).toBe(0)
    })

    test("sets a repeating alarm and creates the task without a mouse", async ({
      app,
    }) => {
      const alarm = app.getByRole("button", { name: /^Alarm/ })
      await alarm.focus()
      await app.keyboard.press("Enter")
      await app.keyboard.type("choose")
      await app.keyboard.press("Enter")
      await expect(app.locator("[data-day]:focus")).toHaveCount(1)
      await app.keyboard.press("Enter")
      const time = app.getByLabel("Time")
      await expect(time).toBeFocused()
      await time.fill("08:30")
      await app.getByRole("button", { name: "Weekdays" }).focus()
      await app.keyboard.press("Enter")
      await expect(time).toBeFocused()
      await expect(
        app.getByRole("button", { name: "Set alarm" })
      ).toContainText("↵")
      await app.keyboard.press("Enter")
      await expect(alarm).toBeFocused()
      await expect(alarm).toContainText("8:30 AM")
      expect(await created(app)).toBe(0)
      await app.keyboard.press("Meta+Enter")
      await expect.poll(() => created(app)).toBe(1)
      await expect
        .poll(() =>
          app.evaluate<number>("window.board.alarms[0]?.repeatDays ?? 0")
        )
        .toBe(62)
    })

    for (const pick of ["Space", "Enter"]) {
      test(`Tab reaches every part of a custom alarm and ${pick} picks the days`, async ({
        app,
      }) => {
        const alarm = app.getByRole("button", { name: /^Alarm/ })
        await alarm.focus()
        await app.keyboard.press("Enter")
        await app.keyboard.type("choose")
        await app.keyboard.press("Enter")
        await expect(app.locator("[data-day]:focus")).toHaveCount(1)
        const time = app.getByLabel("Time")
        await app.keyboard.press("Tab")
        await expect(time).toBeFocused()
        await app.keyboard.type("08")
        await app.keyboard.press("Tab")
        await app.keyboard.type("30")
        await app.keyboard.press("Tab")
        await app.keyboard.type("a")
        await expect(time).toHaveValue("08:30")
        await app.keyboard.press("Tab")
        for (const name of ["Never", "Weekdays", "Every day", ...DAYS]) {
          const button = app.getByRole("button", { name, exact: true })
          await expect(button).toBeFocused()
          if (name === "Saturday" || name === "Sunday") {
            await app.keyboard.press(pick)
            await expect(button).toHaveAttribute("aria-pressed", "true")
            await expect(button).toBeFocused()
          }
          if (name !== DAYS.at(-1)) await app.keyboard.press("Tab")
        }
        await app.keyboard.press("Shift+Tab")
        await app.keyboard.press("Tab")
        await app.keyboard.press("Enter")
        await expect(openPicker(app)).toHaveCount(0)
        await expect(alarm).toBeFocused()
        await expect(alarm).toContainText("8:30 AM")
        expect(await created(app)).toBe(0)
        await app.keyboard.press("Meta+Enter")
        await expect
          .poll(() =>
            app.evaluate<number>("window.board.alarms[0]?.repeatDays ?? 0")
          )
          .toBe(65)
      })
    }

    test("holding ⌘Enter creates one task", async ({ app }) => {
      await hold(app, "Meta+Enter")
      await expect.poll(() => created(app)).toBe(1)
      await app.waitForTimeout(200)
      expect(await created(app)).toBe(1)
    })
  })
}

test("⌘Enter in a list of an automation does not save it", async ({ app }) => {
  await app.goto("/automations/new")
  await app.getByRole("textbox", { name: "Name" }).fill("Tell me")
  const picker = app.locator("form [aria-haspopup]").first()
  await picker.focus()
  await app.keyboard.press("ArrowDown")
  await expect(picker).toHaveAttribute("aria-expanded", "true")
  await app.keyboard.press("Meta+Enter")
  await expect(app.getByRole("textbox", { name: "Name" })).toHaveValue(
    "Tell me"
  )
  expect(
    await app.evaluate<boolean>(
      "window.board.commands.includes('save_automation')"
    )
  ).toBe(false)
})
