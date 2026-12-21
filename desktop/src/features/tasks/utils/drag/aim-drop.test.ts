import { describe, expect, it } from "vitest"

import { aimDrop } from "@/features/tasks/utils/drag/aim-drop"

const column = { statusId: "todo", taskIds: ["a", "b", "c"], canOrder: true }
const base = {
  column,
  pointed: null,
  isOverHeader: false,
  draggedIds: new Set(["x"]),
  hasOnlyOwnTasks: false,
}

describe("aimDrop", () => {
  it("drops before or after the task under the pointer", () => {
    const before = { taskId: "b", isAfter: false }
    expect(aimDrop({ ...base, pointed: before })?.nextTaskId).toBe("b")
    const after = { taskId: "b", isAfter: true }
    expect(aimDrop({ ...base, pointed: after })?.nextTaskId).toBe("c")
  })

  it("skips the dragged tasks when it looks for the next one", () => {
    const pointed = { taskId: "a", isAfter: true }
    const draggedIds = new Set(["b"])
    expect(aimDrop({ ...base, pointed, draggedIds })?.nextTaskId).toBe("c")
  })

  it("goes first over the header and last over the empty space", () => {
    expect(aimDrop({ ...base, isOverHeader: true })?.nextTaskId).toBe("a")
    expect(aimDrop(base)).toMatchObject({
      nextTaskId: null,
      line: { taskId: "c", edge: "after" },
    })
  })

  it("only changes the status where tasks have no order of their own", () => {
    const finished = { ...column, canOrder: false }
    expect(aimDrop({ ...base, column: finished })?.line).toBeNull()
    expect(
      aimDrop({ ...base, column: finished, hasOnlyOwnTasks: true })
    ).toBeNull()
  })
})
