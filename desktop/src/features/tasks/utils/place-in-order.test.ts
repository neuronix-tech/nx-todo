import { describe, expect, it } from "vitest"

import {
  placeInOrder,
  type OrderMove,
} from "@/features/tasks/utils/place-in-order"

const COLUMN = ["a", "b", "c", "d"]

function place(ids: string[], move: OrderMove) {
  const neighbor = placeInOrder(COLUMN, ids, move)
  return neighbor && `${neighbor.edge} ${neighbor.taskId}`
}

describe("placeInOrder", () => {
  it("moves one place up or down", () => {
    expect(place(["c"], "up")).toBe("before b")
    expect(place(["b"], "down")).toBe("after c")
    expect(place(["c"], "down")).toBe("after d")
  })

  it("moves to the top or the bottom", () => {
    expect(place(["c"], "top")).toBe("before a")
    expect(place(["b"], "bottom")).toBe("after d")
  })

  it("moves several tasks together", () => {
    expect(place(["b", "c"], "up")).toBe("before a")
    expect(place(["a", "c"], "down")).toBe("after d")
    expect(place(["a", "c"], "up")).toBe("before b")
  })

  it("does nothing at the edges", () => {
    expect(place(["a"], "up")).toBeNull()
    expect(place(["c", "d"], "down")).toBeNull()
    expect(place(COLUMN, "top")).toBeNull()
  })
})
