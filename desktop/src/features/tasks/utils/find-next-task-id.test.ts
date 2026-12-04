import { describe, expect, it } from "vitest"

import { findNextTaskId } from "@/features/tasks/utils/find-next-task-id"

const column = ["a", "b", "c"]

describe("findNextTaskId", () => {
  it("moves down past the task under the pointer", () => {
    const drop = { column, taskId: "a", overId: "b", isNewColumn: false }
    expect(findNextTaskId(drop)).toBe("c")
  })

  it("moves up above the task under the pointer", () => {
    const drop = { column, taskId: "c", overId: "a", isNewColumn: false }
    expect(findNextTaskId(drop)).toBe("a")
  })

  it("goes last when dropped on the empty part of its column", () => {
    const drop = { column, taskId: "a", overId: "todo", isNewColumn: false }
    expect(findNextTaskId(drop)).toBeNull()
  })

  it("keeps the previewed place in a new column", () => {
    const drop = { column, taskId: "b", overId: "b", isNewColumn: true }
    expect(findNextTaskId(drop)).toBe("c")
  })
})
