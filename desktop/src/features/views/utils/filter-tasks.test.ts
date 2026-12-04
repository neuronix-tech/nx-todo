import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { filterTasks } from "@/features/views/utils/filter-tasks"

const tasks = [
  buildTask({ id: "a", source: "orca", priority: "high", tagIds: ["dev"] }),
  buildTask({ id: "b", source: "orca", priority: "low", tagIds: ["dev"] }),
  buildTask({ id: "c", source: "linear", priority: "high" }),
]

function ids(result: typeof tasks) {
  return result.map((task) => task.id)
}

describe("filterTasks", () => {
  it("keeps every task without filters", () => {
    expect(ids(filterTasks(tasks, EMPTY_FILTERS))).toEqual(["a", "b", "c"])
  })

  it("combines sections and accepts any value inside one", () => {
    const filters = {
      ...EMPTY_FILTERS,
      sources: ["orca" as const],
      priorities: ["high" as const, "urgent" as const],
      tagIds: ["dev"],
    }
    expect(ids(filterTasks(tasks, filters))).toEqual(["a"])
  })

  it("can ignore one section to count its options", () => {
    const filters = { ...EMPTY_FILTERS, sources: ["linear" as const] }
    expect(ids(filterTasks(tasks, filters, "sources"))).toHaveLength(3)
  })
})
