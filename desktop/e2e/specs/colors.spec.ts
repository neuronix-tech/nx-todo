import { addDays, format } from "date-fns"

import { buildResource } from "@/features/resources/fixtures/build-resource"
import type { Alarm } from "@/types/bindings/alarms"

import { card, column, expect, test } from "../support/app"
import { installBackend, seedTask } from "../support/board"

function dueIn(days: number) {
  return format(addDays(new Date(), days), "yyyy-MM-dd")
}

function alarmOn(taskId: string, values: Partial<Alarm>): Alarm {
  return {
    id: taskId,
    taskId,
    time: "09:00",
    date: null,
    repeatDays: 0,
    isOn: true,
    ringsAt: addDays(new Date(), 1).toISOString(),
    isSnoozed: false,
    ringingSince: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...values,
  }
}

const EVENT = buildResource("google-calendar")
const SCHEDULED = {
  ...EVENT,
  isProperty: true,
  metadata: {
    ...EVENT.metadata,
    timeRange: `${dueIn(1)}T10:00:00/${dueIn(1)}T11:00:00`,
  },
}

const BADGE_TASKS = [
  seedTask({ id: "late", title: "Late task", dueDate: dueIn(-2) }),
  seedTask({ id: "today", title: "Today task", dueDate: dueIn(0) }),
  seedTask({ id: "soon", title: "Soon task", dueDate: dueIn(1) }),
  seedTask({ id: "later", title: "Later task", dueDate: dueIn(20) }),
  seedTask({ id: "alarm", title: "Alarm task" }),
  seedTask({ id: "snoozed", title: "Snoozed task" }),
  seedTask({ id: "ringing", title: "Ringing task" }),
  seedTask({ id: "event", title: "Event task", resources: [SCHEDULED] }),
].map((task, index) => ({ ...task, number: index + 1, position: index }))

const BADGE_ALARMS = [
  alarmOn("alarm", {}),
  alarmOn("snoozed", { isSnoozed: true }),
  alarmOn("ringing", { ringingSince: new Date().toISOString() }),
]

test("nothing changes its colour under the pointer", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("d")
  await app.keyboard.type("tomorrow")
  await app.keyboard.press("Enter")
  const buttons = [
    app.getByRole("button", { name: "Soon: 1" }),
    app.getByRole("button", { name: "New task in In progress" }),
    app.getByRole("button", { name: "Manual" }),
    app.getByRole("button", { name: /^Search/ }),
  ]
  for (const button of buttons) {
    await app.mouse.move(0, 0)
    const color = await button.evaluate((node) => getComputedStyle(node).color)
    await button.hover()
    await app.waitForTimeout(200)
    await expect(button).toHaveCSS("color", color)
  }
})

for (const theme of ["light", "dark"]) {
  test(`badges keep their colour under the pointer in ${theme}`, async ({
    page,
  }) => {
    await page.addInitScript(
      ([alarms, chosenTheme]) => {
        localStorage.setItem("alarms", alarms)
        localStorage.setItem("nx-todo-theme", chosenTheme)
      },
      [
        JSON.stringify(BADGE_ALARMS),
        JSON.stringify({ state: { theme }, version: 0 }),
      ] as const
    )
    await page.addInitScript(installBackend, BADGE_TASKS)
    await page.goto("/")
    await expect(page.locator("html.dark")).toHaveCount(
      theme === "dark" ? 1 : 0
    )
    const badges = [
      ...BADGE_TASKS.map(({ title }) => ({
        badge: card(page, title).locator("span[data-variant]"),
        hint: /^(Due|Alarm:|Scheduled) /,
      })),
      ...["1 late", "1 due today"].map((name) => ({
        badge: column(page, "To do").getByLabel(name, { exact: true }),
        hint: name,
      })),
    ]
    const tooltip = page.locator("[data-slot=tooltip-content]")
    for (const { badge, hint } of badges) {
      await page.mouse.move(0, 0)
      await expect(tooltip).toHaveCount(0)
      const [color, background] = await badge.evaluate((node) => {
        const style = getComputedStyle(node)
        return [style.color, style.backgroundColor]
      })
      await badge.hover()
      await expect(tooltip).toHaveText(hint)
      await page.waitForTimeout(200)
      await expect(badge).toHaveCSS("color", color)
      await expect(badge).toHaveCSS("background-color", background)
    }
  })
}
