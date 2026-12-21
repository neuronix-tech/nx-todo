import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { finishedSince } from "@/features/views/utils/finished-since"
import { isOlderTask } from "@/features/views/utils/is-older-task"
import type { FinishedLimit } from "@/types/bindings/preferences"

const TODAY = "2026-12-18"
const finishedIds = new Set(["done"])

function finishedAt(day: string, time: string) {
  return buildTask({
    statusId: "done",
    completedAt: new Date(`${day}T${time}`).toISOString(),
  })
}

function isHidden(
  limit: FinishedLimit,
  task: ReturnType<typeof buildTask>,
  today = TODAY
) {
  return isOlderTask(task, { finishedIds, since: finishedSince(limit, today) })
}

describe("isOlderTask", () => {
  it("counts calendar days, so a task leaves at midnight", () => {
    const task = finishedAt("2026-12-11", "00:00:00")
    expect(isHidden("week", task)).toBe(false)
    expect(isHidden("week", task, "2026-12-19")).toBe(true)
    expect(isHidden("week", finishedAt("2026-12-10", "23:59:59"))).toBe(true)
  })

  it("keeps what was finished yesterday in the past day", () => {
    expect(isHidden("day", finishedAt("2026-12-17", "08:00:00"))).toBe(false)
    expect(isHidden("day", finishedAt("2026-12-16", "23:00:00"))).toBe(true)
  })

  it("follows the other choices", () => {
    const old = finishedAt("2026-11-18", "12:00:00")
    expect(isHidden("month", old)).toBe(false)
    expect(isHidden("month", old, "2026-12-19")).toBe(true)
    expect(isHidden("all", finishedAt("2020-01-01", "12:00:00"))).toBe(false)
    expect(isHidden("none", finishedAt(TODAY, "12:00:00"))).toBe(true)
  })

  it("never hides a task that is not finished", () => {
    expect(isHidden("none", buildTask({ statusId: "todo" }))).toBe(false)
  })
})
