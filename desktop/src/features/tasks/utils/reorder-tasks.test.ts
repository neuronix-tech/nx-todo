import { describe, expect, it } from "vitest"

import { reorderTasks } from "@/features/tasks/utils/reorder-tasks"
import { buildTask } from "@/features/tasks/fixtures/build-task"

const tasks = [
  buildTask({ id: "a", statusId: "todo" }),
  buildTask({ id: "b", statusId: "todo" }),
  buildTask({ id: "c", statusId: "done" }),
]

function order(result: typeof tasks) {
  return result.map((task) => `${task.id}:${task.statusId}`)
}

describe("reorderTasks", () => {
  it("places a task before another one in a different column", () => {
    expect(order(reorderTasks(tasks, "a", "done", "c"))).toEqual([
      "b:todo",
      "a:done",
      "c:done",
    ])
  })

  it("places a task at the end when there is no next task", () => {
    expect(order(reorderTasks(tasks, "a", "todo", null))).toEqual([
      "b:todo",
      "c:done",
      "a:todo",
    ])
  })
})
