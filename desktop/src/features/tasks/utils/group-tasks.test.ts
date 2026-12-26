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

describe("groupTasks", () => {
  it("keeps the shared order in every group, also the finished ones", () => {
    const [todo, done] = groupTasks({
      tasks,
      statuses,
      olderCounts: new Map([["done", 4]]),
      collapsedIds: ["todo"],
    })
    expect(todo).toMatchObject({ isCollapsed: true, olderCount: 0 })
    expect(done?.tasks.map(({ id }) => id)).toEqual(["a", "c", "d"])
    expect(done?.olderCount).toBe(4)
  })
})
