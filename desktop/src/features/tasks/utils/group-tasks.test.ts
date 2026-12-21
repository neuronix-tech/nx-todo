import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { groupTasks } from "@/features/tasks/utils/group-tasks"
import type { Status } from "@/types/bindings/workflow"

function status(id: string, category: Status["category"]): Status {
  return { id, name: id, color: "zinc", category, position: 0 }
}

const statuses = [status("todo", "open"), status("done", "done")]
const tasks = [
  buildTask({ id: "a", statusId: "done", completedAt: "2026-01-01T10:00:00Z" }),
  buildTask({ id: "b", statusId: "todo" }),
  buildTask({ id: "c", statusId: "done", completedAt: "2026-01-03T10:00:00Z" }),
  buildTask({ id: "d", statusId: "done", completedAt: "2026-01-02T10:00:00Z" }),
]

function group(sortGroup: Parameters<typeof groupTasks>[0]["sortGroup"]) {
  return groupTasks({
    tasks,
    statuses,
    olderCounts: new Map([["done", 4]]),
    collapsedIds: ["todo"],
    sortGroup,
  })
}

describe("groupTasks", () => {
  it("orders finished tasks by when they were finished", () => {
    const [todo, done] = group(null)
    expect(todo).toMatchObject({ isCollapsed: true, olderCount: 0 })
    expect(done?.tasks.map(({ id }) => id)).toEqual(["c", "d", "a"])
    expect(done).toMatchObject({ isRecentFirst: true, olderCount: 4 })
  })

  it("follows the column a person sorted by in every group", () => {
    const done = group((own) => own.toReversed())[1]
    expect(done?.tasks.map(({ id }) => id)).toEqual(["d", "c", "a"])
    expect(done?.isRecentFirst).toBe(false)
  })
})
