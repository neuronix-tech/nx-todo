import type { Page } from "@playwright/test"

import type { Alarm } from "@/types/bindings/alarms"

import { card, expect, test } from "../support/app"

function ringing(values: Partial<Alarm>): Alarm {
  return {
    id: "ringing",
    taskId: "b",
    time: "09:00",
    date: null,
    repeatDays: 0,
    isOn: true,
    ringsAt: null,
    isSnoozed: false,
    ringingSince: new Date(Date.now() - 30_000).toISOString(),
    createdAt: "2026-01-01T00:00:00.000Z",
    ...values,
  }
}

async function openPanel(app: Page, alarms: Alarm[]) {
  await app.evaluate((seed) => {
    localStorage.setItem("alarms", JSON.stringify(seed))
  }, alarms)
  await app.goto("/alarm")
  await expect(app.getByRole("region", { name: "Ringing alarm" })).toBeVisible()
  await app.waitForTimeout(900)
}

function savedAlarms(app: Page) {
  return app.evaluate(
    () => (window as unknown as { board: { alarms: Alarm[] } }).board.alarms
  )
}

test("sets an alarm by typing when", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("l")
  await app.keyboard.type("tomorrow 7am")
  await expect(
    app.getByRole("option", { name: /Tomorrow at 7:00 AM/ })
  ).toBeVisible()
  await app.keyboard.press("Enter")
  await expect(app.getByText("Alarm set.")).toBeVisible()
  await expect(card(app, "Review design")).toContainText("7:00 AM")
  await card(app, "Review design").click()
  await expect(
    app.getByRole("button", { name: "Edit the alarm at 7:00 AM" })
  ).toContainText("Tomorrow, in")
})

test("turns an alarm off and deletes it with undo", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("l")
  await app.keyboard.type("every day 8am")
  await app.keyboard.press("Enter")
  await card(app, "Review design").click()
  await app.getByRole("switch", { name: "Turn off the alarm" }).click()
  await expect(app.getByText("Every day · Off")).toBeVisible()
  await app.getByRole("switch", { name: "Turn on the alarm" }).click()
  await app.getByRole("button", { name: "Delete alarm" }).click()
  await expect(app.getByText("Alarm deleted.")).toBeVisible()
  await expect(
    app.getByRole("button", { name: "Edit the alarm at 8:00 AM" })
  ).toHaveCount(0)
  await app.keyboard.press("Meta+z")
  await expect(
    app.getByRole("button", { name: "Edit the alarm at 8:00 AM" })
  ).toBeVisible()
})

test("refuses a time that has passed", async ({ app }) => {
  await card(app, "Review design").hover()
  await app.keyboard.press("l")
  await app.keyboard.type("choose")
  await app.keyboard.press("Enter")
  await app.getByLabel("Type when").fill("2020-01-01 9am")
  await app.keyboard.press("Meta+Enter")
  await expect(
    app.getByText("This time has already passed. Choose a later one.")
  ).toBeVisible()
  await expect.poll(() => savedAlarms(app)).toEqual([])
})

test("lists every alarm on its page", async ({ app }) => {
  await card(app, "Fix login").hover()
  await app.keyboard.press("l")
  await app.keyboard.type("weekdays 9")
  await app.keyboard.press("Enter")
  await app.keyboard.press("Meta+7")
  await expect(app.getByRole("heading", { name: "Next" })).toBeVisible()
  await expect(app.getByText("Weekdays ·")).toBeVisible()
  await app.getByRole("button", { name: "Edit the alarm at 9:00 AM" }).focus()
  await app.keyboard.press("Space")
  await expect(app.getByRole("heading", { name: "Off" })).toBeVisible()
  await app.getByRole("button", { name: "Delete all" }).click()
  await expect(app.getByText("No alarms yet")).toBeVisible()
})

test("snoozes a ringing alarm with a key", async ({ app }) => {
  await openPanel(app, [ringing({})])
  await expect(app.getByText("Review design")).toBeVisible()
  await expect(app.getByText("9:00 AM")).toBeVisible()
  await app.keyboard.press("s")
  await expect
    .poll(async () => (await savedAlarms(app))[0]?.isSnoozed)
    .toBe(true)
})

test("stops a ringing alarm with ⌘Enter and keeps a repeating one on", async ({
  app,
}) => {
  await openPanel(app, [ringing({ repeatDays: 127 })])
  await expect(app.getByText("Every day")).toBeVisible()
  await app.keyboard.press("Enter")
  await app.waitForTimeout(300)
  expect((await savedAlarms(app))[0]?.ringingSince).not.toBeNull()
  await app.keyboard.press("Meta+Enter")
  await expect
    .poll(async () => (await savedAlarms(app))[0])
    .toMatchObject({ isOn: true, ringingSince: null })
})

test("marks the task done from a ringing alarm", async ({ app }) => {
  await openPanel(app, [ringing({})])
  await app.keyboard.press("d")
  await expect
    .poll(() =>
      app.evaluate(
        () =>
          (
            window as unknown as {
              board: { tasks: { id: string; statusId: string }[] }
            }
          ).board.tasks.find(({ id }) => id === "b")?.statusId
      )
    )
    .toBe("done")
})

test("shows alarms due together in one list and stops them all", async ({
  app,
}) => {
  await openPanel(app, [
    ringing({ id: "now", taskId: "a", time: "15:00" }),
    ringing({
      id: "missed",
      taskId: "b",
      time: "14:30",
      ringingSince: new Date(Date.now() - 30 * 60_000).toISOString(),
    }),
    ringing({ id: "also", taskId: "c", time: "15:00" }),
  ])
  await expect(app.getByRole("region", { name: "Ringing alarm" })).toHaveCount(
    1
  )
  await expect(app.getByText("3 alarms")).toBeVisible()
  await expect(app.getByText("Send proposal")).toBeVisible()
  await expect(app.getByText("Fix login")).toBeVisible()
  await expect(app.getByText(/Missed, it was due 30 minutes ago/)).toBeVisible()
  await app.keyboard.press("Meta+Enter")
  await expect
    .poll(async () =>
      (await savedAlarms(app)).filter((alarm) => alarm.ringingSince)
    )
    .toEqual([])
})

test("snoozes every alarm due together with one key", async ({ app }) => {
  await openPanel(app, [
    ringing({ id: "one", taskId: "a" }),
    ringing({ id: "two", taskId: "c" }),
  ])
  await expect(app.getByRole("button", { name: /Snooze all/ })).toBeVisible()
  await app.keyboard.press("3")
  await expect
    .poll(async () => (await savedAlarms(app)).map((alarm) => alarm.isSnoozed))
    .toEqual([true, true])
})

test("says when an alarm was missed", async ({ app }) => {
  await openPanel(app, [
    ringing({
      ringingSince: new Date(Date.now() - 30 * 60_000).toISOString(),
    }),
  ])
  await expect(app.getByText("Missed alarm")).toBeVisible()
  await expect(app.getByText(/Missed, it was due 30 minutes ago/)).toBeVisible()
})

test("offers the ringing alarm in the command palette", async ({ app }) => {
  await app.evaluate(() => {
    localStorage.setItem(
      "alarms",
      JSON.stringify([
        {
          id: "ringing",
          taskId: "b",
          time: "09:00",
          date: null,
          repeatDays: 0,
          isOn: true,
          ringsAt: null,
          isSnoozed: false,
          ringingSince: new Date().toISOString(),
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ])
    )
  })
  await app.reload()
  await app.keyboard.press("Meta+k")
  await app.keyboard.type("AL03")
  await app.keyboard.press("Enter")
  await expect.poll(async () => (await savedAlarms(app))[0]?.isOn).toBe(false)
})

function board(app: Page) {
  return app.evaluate(
    () =>
      (
        window as unknown as {
          board: {
            sound: { tone: string; volume: number; startsQuietly: boolean }
            previews: { tone: string; volume: number }[]
          }
        }
      ).board
  )
}

test("chooses the tone and the volume of alarms", async ({ app }) => {
  await app.getByRole("link", { name: "Settings" }).click()
  await expect(app.getByRole("heading", { name: "Alarms" })).toBeVisible()
  await app.getByRole("button", { name: "Alarm tone" }).click()
  await app.keyboard.type("chimes")
  await app.keyboard.press("Enter")
  await expect
    .poll(async () => (await board(app)).sound.tone)
    .toBe("ringtone/Chimes")
  await expect
    .poll(async () => (await board(app)).previews.at(-1))
    .toEqual({ tone: "ringtone/Chimes", volume: 50 })

  await expect(app.getByPlaceholder("Search tones...")).toHaveCount(0)
  const volume = app.getByRole("slider", { name: "Alarm volume" })
  await volume.focus()
  await app.keyboard.press("PageDown")
  await app.keyboard.press("PageDown")
  await app.keyboard.press("PageDown")
  await app.keyboard.press("ArrowDown")
  await expect(app.getByText("19%")).toBeVisible()
  await expect.poll(async () => (await board(app)).sound.volume).toBe(19)
  await expect
    .poll(async () => (await board(app)).previews.at(-1)?.volume)
    .toBe(19)

  await app.getByRole("switch", { name: "Start quietly" }).click()
  await expect
    .poll(async () => (await board(app)).sound.startsQuietly)
    .toBe(false)
  await app.getByRole("link", { name: "Alarms" }).click()
  await app.getByRole("link", { name: "Settings" }).click()
  await expect(app.getByText("19%")).toBeVisible()
  await expect(app.getByRole("button", { name: "Alarm tone" })).toContainText(
    "Chimes"
  )
})
