import { describe, expect, it } from "vitest"

import {
  placeInOrder,
  type OrderMove,
} from "@/features/tasks/utils/place-in-order"

const COLUMN = ["a", "b", "c", "d"]

function next(ids: string[], move: OrderMove) {
  return placeInOrder(COLUMN, ids, move)?.nextTaskId
}

describe("placeInOrder", () => {
  it("moves one place up or down", () => {
    expect(next(["c"], "up")).toBe("b")
    expect(next(["b"], "down")).toBe("d")
    expect(next(["c"], "down")).toBeNull()
  })

  it("moves to the top or the bottom", () => {
    expect(next(["c"], "top")).toBe("a")
    expect(next(["b"], "bottom")).toBeNull()
  })

  it("moves several tasks together", () => {
    expect(next(["b", "c"], "up")).toBe("a")
    expect(next(["a", "c"], "down")).toBeNull()
    expect(next(["a", "c"], "up")).toBe("b")
  })

  it("does nothing at the edges", () => {
    expect(placeInOrder(COLUMN, ["a"], "up")).toBeNull()
    expect(placeInOrder(COLUMN, ["c", "d"], "down")).toBeNull()
    expect(placeInOrder(COLUMN, COLUMN, "top")).toBeNull()
  })
})
