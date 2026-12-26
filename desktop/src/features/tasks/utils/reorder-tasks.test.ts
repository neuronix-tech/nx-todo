import { describe, expect, it } from "vitest"

import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import { buildTask } from "@/features/tasks/fixtures/build-task"
import type { Neighbor } from "@/types/bindings/tasks"

const finishedIds = new Set(["done"])
const tasks = [
  buildTask({ id: "a", statusId: "todo" }),
  buildTask({ id: "b", statusId: "todo" }),
  buildTask({ id: "c", statusId: "done", completedAt: "2026-01-01" }),
]

function before(taskId: string): Neighbor {
  return { taskId, edge: "before" }
}

function after(taskId: string): Neighbor {
  return { taskId, edge: "after" }
}

function order(ids: string[], place: { statusId: string; neighbor: Neighbor }) {
  return reorderTasks(tasks, ids, place, finishedIds).map(
    (task) => `${task.id}:${task.statusId}`
  )
}

describe("reorderTasks", () => {
  it("places a task before another one in a different column", () => {
    expect(order(["a"], { statusId: "done", neighbor: before("c") })).toEqual([
      "b:todo",
      "a:done",
      "c:done",
    ])
  })

  it("places a task right after another one, before the hidden ones", () => {
    expect(order(["a"], { statusId: "todo", neighbor: after("b") })).toEqual([
      "b:todo",
      "a:todo",
      "c:done",
    ])
  })

  it("keeps several tasks together and in the shared order", () => {
    expect(
      order(["c", "b"], { statusId: "todo", neighbor: before("a") })
    ).toEqual(["b:todo", "c:todo", "a:todo"])
  })

  it("remembers when a task was finished and forgets it when it opens", () => {
    const finished = reorderTasks(
      tasks,
      ["a"],
      { statusId: "done", neighbor: after("b") },
      finishedIds
    )
    expect(finished[1]?.completedAt).not.toBeNull()
    const opened = reorderTasks(
      tasks,
      ["c"],
      { statusId: "todo", neighbor: after("b") },
      finishedIds
    )
    expect(opened[2]?.completedAt).toBeNull()
  })
})
