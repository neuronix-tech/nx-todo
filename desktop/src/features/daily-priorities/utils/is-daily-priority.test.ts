import { expect, test } from "vitest"

import { isDailyPriority } from "@/features/daily-priorities/utils/is-daily-priority"
import { buildTask } from "@/features/tasks/fixtures/build-task"
import type { Task } from "@/types/bindings/tasks"

function isShown(values: Partial<Task>) {
  return isDailyPriority(buildTask(values), "2026-12-31")
}

test("has what is late, due today and due tomorrow", () => {
  expect(isShown({ dueDate: "2026-12-30" })).toBe(true)
  expect(isShown({ dueDate: "2026-12-31" })).toBe(true)
  expect(isShown({ dueDate: "2027-01-01" })).toBe(true)
})

test("leaves out what is due later or has no date", () => {
  expect(isShown({ dueDate: "2027-01-02" })).toBe(false)
  expect(isShown({ priority: "high" })).toBe(false)
})

test("has urgent tasks with any due date or none", () => {
  expect(isShown({ priority: "urgent" })).toBe(true)
  expect(isShown({ priority: "urgent", dueDate: "2027-03-01" })).toBe(true)
})
