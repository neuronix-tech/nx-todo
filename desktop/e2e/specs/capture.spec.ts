import type { Locator, Page } from "@playwright/test"

import { expect, test } from "../support/app"

const WIDTH = 640
const HEIGHT = 700
const LISTS = [
  "Status",
  "Priority",
  "Project",
  "Tags",
  "Due date",
  "Alarm",
  "Apps",
]

interface Saved {
  tasks: { id: string; title: string; dueDate: string | null }[]
  alarms: { taskId: string; time: string; date: string | null }[]
}

declare global {
  interface Window {
    places?: string[]
  }
}

function inDays(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`
}

function title(app: Page) {
  return app.getByRole("textbox", { name: "Title" })
}

function focusedDay(app: Page) {
  return app.locator("[data-day]:focus")
}

function openList(app: Page) {
  return app.locator("[data-slot='popover-content']")
}

function sizeOf(list: Locator) {
  return list.evaluate((element: HTMLElement) => [
    element.offsetWidth,
    element.offsetHeight,
  ])
}

async function expectAllVisible(app: Page) {
  await expect(title(app)).toBeInViewport({ ratio: 1 })
  await expect(openList(app)).toBeInViewport({ ratio: 1 })
  expect(
    await app.evaluate(
      () => document.documentElement.scrollTop + document.body.scrollTop
    )
  ).toBe(0)
}

async function readSaved(app: Page, name: string) {
  const { tasks, alarms } = await app.evaluate<Saved>("window.board")
  const task = tasks.find((candidate) => candidate.title === name)
  return { task, alarm: alarms.find(({ taskId }) => taskId === task?.id) }
}

test.beforeEach(async ({ app }) => {
  await app.setViewportSize({ width: WIDTH, height: HEIGHT })
  await app.goto("/capture")
  await expect(title(app)).toBeFocused()
})

test("chooses a due date on the calendar without scrolling the form", async ({
  app,
}) => {
  await app.keyboard.type("Pay the rent")
  await app.getByRole("button", { name: "Due date" }).focus()
  await app.keyboard.press("ArrowDown")
  await expect(app.getByPlaceholder("Choose a day...")).toBeFocused()
  await expectAllVisible(app)
  await app.keyboard.press("ArrowRight")
  await expect(focusedDay(app)).toHaveCount(1)
  const size = await sizeOf(openList(app))
  for (let week = 0; week < 10; week += 1) {
    await app.keyboard.press("ArrowDown")
    await expect(focusedDay(app)).toHaveCount(1)
    await expectAllVisible(app)
    expect(await sizeOf(openList(app))).toEqual(size)
  }
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+Enter")
  await expect
    .poll(async () => (await readSaved(app, "Pay the rent")).task?.dueDate)
    .toBe(inDays(70))
})

test("goes back from the first column of the calendar to the list", async ({
  app,
}) => {
  await app.getByRole("button", { name: "Due date" }).focus()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("ArrowRight")
  await expect(focusedDay(app)).toHaveCount(1)
  for (let step = 0; step <= new Date().getDay(); step += 1) {
    await app.keyboard.press("ArrowLeft")
  }
  await expect(app.getByPlaceholder("Choose a day...")).toBeFocused()
})

test("sets an alarm for a chosen day and time", async ({ app }) => {
  await app.keyboard.type("Water the plants")
  const alarm = app.getByRole("button", { name: /^Alarm/ })
  await alarm.focus()
  await app.keyboard.press("ArrowDown")
  await app.keyboard.type("choose")
  await app.keyboard.press("Enter")
  await expect(focusedDay(app)).toHaveCount(1)
  await expectAllVisible(app)
  await app.keyboard.press("ArrowRight")
  await app.keyboard.press("ArrowDown")
  await app.keyboard.press("Enter")
  await expect(app.getByLabel("Time")).toBeFocused()
  await app.getByLabel("Time").fill("17:30")
  await app.keyboard.press("Meta+Enter")
  await expect(alarm).toContainText("5:30 PM")
  await expect(alarm).toBeFocused()
  await expect(title(app)).toHaveValue("Water the plants")
  await app.keyboard.press("Meta+Enter")
  await expect
    .poll(async () => (await readSaved(app, "Water the plants")).alarm)
    .toMatchObject({ time: "17:30" })
})

test("opens the custom alarm with a click", async ({ app }) => {
  await app.getByRole("button", { name: /^Alarm/ }).click()
  await app.getByText("Choose a date and time...").click()
  await expect(app.getByRole("button", { name: "Set alarm" })).toBeVisible()
  await expectAllVisible(app)
  await app.keyboard.press("Escape")
  await expect(app.getByPlaceholder(/^When/)).toBeFocused()
  await app.keyboard.press("Escape")
  await expect(app.getByRole("button", { name: /^Alarm/ })).toBeFocused()
})

test("takes clicks only on the form until a list opens", async ({ app }) => {
  const height = () => app.evaluate<number>("window.clickableHeight")
  await expect.poll(height).toBeLessThan(320)
  const closed = await height()
  await app.getByRole("button", { name: "Priority" }).click()
  await expect.poll(height).toBe(HEIGHT)
  await app.keyboard.press("Escape")
  await expect.poll(height).toBe(closed)
})

for (const list of LISTS) {
  test(`opens ${list} in one place`, async ({ app }) => {
    await app.evaluate(() => {
      const places: string[] = []
      window.places = places
      const record = () => {
        const element = document.querySelector<HTMLElement>(
          "[data-slot='popover-content']"
        )
        const holder = element?.parentElement
        if (element && holder) {
          const { left, top } = holder.getBoundingClientRect()
          places.push(
            `${element.dataset.side} ${Math.round(left)} ${Math.round(top)}`
          )
        }
        requestAnimationFrame(record)
      }
      record()
    })
    await app.getByRole("button", { name: new RegExp(`^${list}`) }).click()
    await expect
      .poll(() => app.evaluate(() => window.places?.length))
      .toBeGreaterThan(20)
    const places = await app.evaluate(() => window.places)
    expect(new Set(places).size).toBe(1)
  })
}
