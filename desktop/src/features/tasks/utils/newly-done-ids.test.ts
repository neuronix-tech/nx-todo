import { describe, expect, it } from "vitest"

import { newlyDoneIds } from "@/features/tasks/utils/newly-done-ids"
import type { PreviousValue } from "@/types/bindings/tasks"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

function status(id: string, category: StatusCategory): Status {
  return { id, name: id, color: "zinc", category, position: 0 }
}

function placed(taskId: string, statusId: string): PreviousValue {
  const value = { statusId, neighbor: null, completedAt: null }
  return { taskId, value: { kind: "place", value } }
}

const statuses = [
  status("todo", "open"),
  status("done", "done"),
  status("shipped", "done"),
  status("canceled", "canceled"),
]

describe("newlyDoneIds", () => {
  it("lists the tasks that were not done before", () => {
    const previous = [
      placed("a", "todo"),
      placed("b", "shipped"),
      placed("c", "canceled"),
      placed("d", "done"),
    ]
    expect(newlyDoneIds({ previous }, "done", statuses)).toEqual(["a", "c"])
  })

  it("lists nothing for other statuses and other changes", () => {
    const previous = [placed("a", "todo")]
    expect(newlyDoneIds({ previous }, "canceled", statuses)).toEqual([])
    expect(newlyDoneIds({ previous }, null, statuses)).toEqual([])
  })
})
