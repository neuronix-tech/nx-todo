import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { previewChange } from "@/features/tasks/utils/preview-change"

const finishedIds = new Set(["done"])
const tasks = [
  buildTask({ id: "a", statusId: "todo", tagIds: ["x"] }),
  buildTask({ id: "b", statusId: "done", completedAt: "2026-01-01" }),
  buildTask({ id: "c", statusId: "todo" }),
]

describe("previewChange", () => {
  it("keeps the place of the tasks of a status change and skips those already there", () => {
    const result = previewChange(
      tasks,
      ["b", "c"],
      { field: "statusId", value: "done" },
      finishedIds
    )
    expect(result.map(({ id }) => id)).toEqual(["a", "b", "c"])
    expect(result[1]?.completedAt).toBe("2026-01-01")
    expect(result[2]?.completedAt).not.toBeNull()
  })

  it("adds a tag without removing the others", () => {
    const result = previewChange(
      tasks,
      ["a", "c"],
      { field: "addTag", value: "y" },
      finishedIds
    )
    expect(result.map(({ tagIds }) => tagIds)).toEqual([["x", "y"], [], ["y"]])
  })

  it("never makes a task block itself", () => {
    const result = previewChange(
      tasks,
      ["a", "c"],
      { field: "addBlocker", value: "a" },
      finishedIds
    )
    expect(result.map(({ blockerIds }) => blockerIds)).toEqual([[], [], ["a"]])
  })
})
