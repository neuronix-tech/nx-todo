import { describe, expect, it } from "vitest"

import { firstStatus } from "@/features/workflow/utils/first-status"
import { orderStatuses } from "@/features/workflow/utils/order-statuses"
import type { Status, StatusCategory } from "@/types/bindings/workflow"

function build(id: string, category: StatusCategory): Status {
  return { id, name: id, color: "zinc", category, position: 1 }
}

const statuses = [
  build("inactive", "inactive"),
  build("backlog", "backlog"),
  build("todo", "open"),
  build("in-progress", "active"),
  build("waiting", "active"),
  build("done", "done"),
  build("canceled", "canceled"),
]

function ids(ordered: Status[]): string[] {
  return ordered.map(({ id }) => id)
}

describe("orderStatuses", () => {
  it("reads the board from left to right as work advances", () => {
    expect(ids(orderStatuses(statuses, "board"))).toEqual(ids(statuses))
  })

  it("starts the list and the table with what matters most", () => {
    const expected = [
      "in-progress",
      "waiting",
      "todo",
      "backlog",
      "inactive",
      "done",
      "canceled",
    ]
    expect(ids(orderStatuses(statuses, "list"))).toEqual(expected)
    expect(ids(orderStatuses(statuses, "table"))).toEqual(expected)
  })
})

describe("firstStatus", () => {
  it("finds where a task of a category starts", () => {
    expect(firstStatus(statuses, "open")?.id).toBe("todo")
    expect(firstStatus([], "open")).toBeUndefined()
  })
})
