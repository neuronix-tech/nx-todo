import { describe, expect, it } from "vitest"

import { matchScore } from "@/lib/search/match-score"

describe("matchScore", () => {
  it("requires every word and ignores accents", () => {
    expect(matchScore("Versión de producción", "produccion version")).toBe(1)
    expect(matchScore("Versión de producción", "version previa")).toBe(0)
  })

  it("ranks the start of a word above its middle", () => {
    expect(matchScore("Reconfigure", "conf")).toBeLessThan(
      matchScore("Project config", "conf")
    )
  })

  it("finds keywords and ranks them below any match in the text", () => {
    const byKeyword = matchScore("Friday", "next", ["Next month"])
    expect(byKeyword).toBeGreaterThan(0)
    expect(byKeyword).toBeLessThan(matchScore("Reconfigure", "conf"))
    expect(matchScore("Friday", "tuesday", ["Next month"])).toBe(0)
  })

  it("does not match scattered letters", () => {
    expect(matchScore("chore: one new fix", "conf")).toBe(0)
  })
})
