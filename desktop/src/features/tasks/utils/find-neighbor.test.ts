import { describe, expect, it } from "vitest"

import { findNeighbor } from "@/features/tasks/utils/find-neighbor"

const columns = [["a", "b", "c"], [], ["d"]]

describe("findNeighbor", () => {
  it("starts at the first task", () => {
    expect(findNeighbor(columns, null, "ArrowDown")).toBe("a")
  })

  it("skips empty columns and stays inside the shorter one", () => {
    expect(findNeighbor(columns, "c", "ArrowRight")).toBe("d")
  })

  it("stops at the edges", () => {
    expect(findNeighbor(columns, "c", "ArrowDown")).toBe("c")
    expect(findNeighbor(columns, "a", "ArrowLeft")).toBe("a")
  })
})
