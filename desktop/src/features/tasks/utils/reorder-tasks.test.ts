import { describe, expect, it } from "vitest"

import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import { buildTask } from "@/features/tasks/fixtures/build-task"

const finishedIds = new Set(["done"])
const tasks = [
  buildTask({ id: "a", statusId: "todo" }),
  buildTask({ id: "b", statusId: "todo" }),
  buildTask({ id: "c", statusId: "done", completedAt: "2026-01-01" }),
]

function order(
  ids: string[],
  place: { statusId: string; nextTaskId: string | null }
) {
  return reorderTasks(tasks, ids, place, finishedIds).map(
    (task) => `${task.id}:${task.statusId}`
  )
}

describe("reorderTasks", () => {
  it("places a task before another one in a different column", () => {
    expect(order(["a"], { statusId: "done", nextTaskId: "c" })).toEqual([
      "b:todo",
      "a:done",
      "c:done",
    ])
  })

  it("places a task at the end when there is no next task", () => {
    expect(order(["a"], { statusId: "todo", nextTaskId: null })).toEqual([
      "b:todo",
      "c:done",
      "a:todo",
    ])
  })

  it("keeps several tasks together and in the order they were given", () => {
    expect(order(["c", "b"], { statusId: "todo", nextTaskId: "a" })).toEqual([
      "c:todo",
      "b:todo",
      "a:todo",
    ])
  })

  it("remembers when a task was finished and forgets it when it opens", () => {
    const finished = reorderTasks(
      tasks,
      ["a"],
      { statusId: "done", nextTaskId: null },
      finishedIds
    )
    expect(finished.at(-1)?.completedAt).not.toBeNull()
    const opened = reorderTasks(
      tasks,
      ["c"],
      { statusId: "todo", nextTaskId: null },
      finishedIds
    )
    expect(opened.at(-1)?.completedAt).toBeNull()
  })
})
