import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { sharedValues } from "@/features/tasks/utils/shared-values"

describe("sharedValues", () => {
  it("tells what every task has from what only some have", () => {
    const tasks = [
      buildTask({ id: "a", tagIds: ["x", "y"] }),
      buildTask({ id: "b", tagIds: ["x"] }),
    ]
    expect(sharedValues(tasks, ({ tagIds }) => tagIds)).toEqual({
      all: ["x"],
      some: ["y"],
    })
  })
})
