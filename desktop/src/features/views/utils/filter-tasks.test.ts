import { describe, expect, it } from "vitest"

import { buildResource } from "@/features/resources/fixtures/build-resource"
import { buildTask } from "@/features/tasks/fixtures/build-task"
import { EMPTY_FILTERS } from "@/features/views/constants/empty-filters"
import { filterTasks } from "@/features/views/utils/filter-tasks"

const tasks = [
  buildTask({
    id: "a",
    resources: [buildResource("orca")],
    priority: "high",
    tagIds: ["dev"],
  }),
  buildTask({
    id: "b",
    resources: [buildResource("orca")],
    priority: "low",
    tagIds: ["dev"],
  }),
  buildTask({
    id: "c",
    resources: [buildResource("linear")],
    priority: "high",
  }),
]

const context = { today: "2026-12-04", finishedIds: new Set(["done"]) }

function ids(result: typeof tasks) {
  return result.map((task) => task.id)
}

describe("filterTasks", () => {
  it("keeps every task without filters", () => {
    expect(ids(filterTasks(tasks, EMPTY_FILTERS, context))).toEqual([
      "a",
      "b",
      "c",
    ])
  })

  it("combines sections and accepts any value inside one", () => {
    const filters = {
      ...EMPTY_FILTERS,
      apps: ["orca"],
      priorities: ["high" as const, "urgent" as const],
      tagIds: ["dev"],
    }
    expect(ids(filterTasks(tasks, filters, context))).toEqual(["a"])
  })

  it("can ignore one section to count its options", () => {
    const filters = { ...EMPTY_FILTERS, apps: ["linear"] }
    expect(ids(filterTasks(tasks, filters, context, "apps"))).toHaveLength(3)
  })

  it("finds the tasks of no app", () => {
    const filters = { ...EMPTY_FILTERS, apps: ["none"] }
    const alone = buildTask({ id: "alone" })
    expect(ids(filterTasks([...tasks, alone], filters, context))).toEqual([
      "alone",
    ])
  })

  it("does not count finished tasks as late", () => {
    const dated = [
      buildTask({ id: "open", dueDate: "2026-12-01" }),
      buildTask({ id: "finished", dueDate: "2026-12-01", statusId: "done" }),
    ]
    const filters = { ...EMPTY_FILTERS, due: ["overdue" as const] }
    expect(ids(filterTasks(dated, filters, context))).toEqual(["open"])
  })
})
