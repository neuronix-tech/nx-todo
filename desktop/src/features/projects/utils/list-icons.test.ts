import { describe, expect, it } from "vitest"

import { listIcons } from "@/features/projects/utils/list-icons"

function first(search: string) {
  const [icon] = listIcons(search, "red")
  return icon && [icon.kind, icon.value]
}

describe("listIcons", () => {
  it("finds icons by what they mean", () => {
    expect(first("launch")).toEqual(["symbol", "Rocket"])
    expect(first("party")).toEqual(["emoji", "🎉"])
  })

  it("uses the letters or the emoji that was typed", () => {
    expect(first("nx")).toEqual(["letters", "nx"])
    expect(first("🦆")).toEqual(["emoji", "🦆"])
  })

  it("finds nothing for other words", () => {
    expect(first("zzzz")).toBeUndefined()
  })
})
