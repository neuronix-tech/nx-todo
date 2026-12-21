import { describe, expect, it } from "vitest"

import { findSurvivor } from "@/features/tasks/utils/selection/find-survivor"

const COLUMNS = [["a", "b", "c"], ["d"]]

describe("findSurvivor", () => {
  it("keeps a task that is still shown", () => {
    expect(findSurvivor(COLUMNS, "b", new Set(["b"]))).toBe("b")
  })

  it("takes the next task, or the previous one at the end", () => {
    expect(findSurvivor(COLUMNS, "b", new Set(["a", "c"]))).toBe("c")
    expect(findSurvivor(COLUMNS, "c", new Set(["a", "b"]))).toBe("b")
  })

  it("highlights nothing when its group is empty", () => {
    expect(findSurvivor(COLUMNS, "d", new Set(["a"]))).toBeNull()
  })
})
