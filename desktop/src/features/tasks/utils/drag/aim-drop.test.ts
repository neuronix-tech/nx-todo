import { describe, expect, it } from "vitest"

import { aimDrop } from "@/features/tasks/utils/drag/aim-drop"

const column = { statusId: "todo", taskIds: ["a", "b", "c"] }
const base = {
  column,
  pointed: null,
  isOverHeader: false,
  draggedIds: new Set(["x"]),
  hasOnlyOwnTasks: false,
}

function before(taskId: string) {
  return { taskId, edge: "before" }
}

function after(taskId: string) {
  return { taskId, edge: "after" }
}

describe("aimDrop", () => {
  it("drops before or after the task under the pointer", () => {
    const above = { taskId: "b", isAfter: false }
    expect(aimDrop({ ...base, pointed: above })?.neighbor).toEqual(before("b"))
    const below = { taskId: "b", isAfter: true }
    expect(aimDrop({ ...base, pointed: below })?.neighbor).toEqual(after("b"))
  })

  it("skips the dragged tasks when it looks for the next one", () => {
    const pointed = { taskId: "b", isAfter: true }
    const draggedIds = new Set(["b"])
    expect(aimDrop({ ...base, pointed, draggedIds })?.neighbor).toEqual(
      before("c")
    )
    const last = { taskId: "c", isAfter: true }
    const lastTwo = new Set(["b", "c"])
    expect(
      aimDrop({ ...base, pointed: last, draggedIds: lastTwo })?.neighbor
    ).toEqual(after("a"))
  })

  it("goes first over the header and last over the empty space", () => {
    expect(aimDrop({ ...base, isOverHeader: true })?.neighbor).toEqual(
      before("a")
    )
    expect(aimDrop(base)).toMatchObject({
      neighbor: after("c"),
      line: after("c"),
    })
  })

  it("only changes the status where there are no tasks to go beside", () => {
    const empty = { ...column, taskIds: [] }
    expect(aimDrop({ ...base, column: empty })).toEqual({
      statusId: "todo",
      neighbor: null,
      line: null,
    })
    expect(
      aimDrop({ ...base, column: empty, hasOnlyOwnTasks: true })
    ).toBeNull()
  })
})
