import { describe, expect, it } from "vitest"

import { dueLabel } from "@/features/tasks/utils/due-label"
import { dueLevel } from "@/features/tasks/utils/due-level"

const TODAY = "2026-12-04"

describe("due dates", () => {
  it.each([
    ["2026-12-01", "late", "3 days late"],
    ["2026-12-03", "late", "1 day late"],
    ["2026-12-04", "today", "Today"],
    ["2026-12-05", "soon", "Tomorrow"],
    ["2026-12-07", "soon", "In 3 days"],
    ["2026-12-08", "later", "Dec 8"],
  ])("%s is %s: %s", (dueDate, level, label) => {
    expect(dueLevel(dueDate, TODAY)).toBe(level)
    expect(dueLabel(dueDate, TODAY, false)).toBe(label)
  })

  it("only shows the day once the task is finished", () => {
    expect(dueLabel("2026-12-01", TODAY, true)).toBe("Dec 1")
  })
})
