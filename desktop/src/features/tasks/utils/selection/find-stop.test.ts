import { describe, expect, it } from "vitest"

import {
  findStop,
  findTaskBeyond,
} from "@/features/tasks/utils/selection/find-stop"

const GROUPS = [
  { id: "doing", isCollapsed: false, taskIds: ["a", "b"] },
  { id: "review", isCollapsed: true, taskIds: ["c"] },
  { id: "todo", isCollapsed: false, taskIds: ["d"] },
]
const NOTHING = { focusedTaskId: null, focusedGroupId: null }

function task(id: string) {
  return { focusedTaskId: id, focusedGroupId: null }
}

function group(id: string) {
  return { focusedTaskId: null, focusedGroupId: id }
}

describe("findStop", () => {
  it("starts on the first task, or on its header when it is collapsed", () => {
    expect(findStop(GROUPS, NOTHING, 1)).toEqual(task("a"))
    expect(findStop(GROUPS.slice(1), NOTHING, 1)).toEqual(group("review"))
  })

  it("stops on every header and skips the tasks of a collapsed group", () => {
    expect(findStop(GROUPS, task("b"), 1)).toEqual(group("review"))
    expect(findStop(GROUPS, group("review"), 1)).toEqual(group("todo"))
    expect(findStop(GROUPS, group("todo"), 1)).toEqual(task("d"))
    expect(findStop(GROUPS, task("a"), -1)).toEqual(group("doing"))
  })

  it("stays at both ends", () => {
    expect(findStop(GROUPS, group("doing"), -1)).toEqual(group("doing"))
    expect(findStop(GROUPS, task("d"), 1)).toEqual(task("d"))
  })
})

describe("findTaskBeyond", () => {
  it("finds the closest task on each side of a header", () => {
    expect(findTaskBeyond(GROUPS, "review", 1)).toBe("d")
    expect(findTaskBeyond(GROUPS, "review", -1)).toBe("b")
    expect(findTaskBeyond(GROUPS, "doing", -1)).toBeNull()
  })
})
