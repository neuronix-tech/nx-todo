import { describe, expect, it } from "vitest"

import { matchFilters } from "@/features/views/utils/match-filters"

const choices = [
  "Orca",
  "Linear",
  "Urgent",
  "Today",
  "To do",
  "Next 7 days",
  "Needs review",
  "Plataforma Escrituración",
].map((label) => ({ label }))

function best(search: string): string[] {
  const [match] = matchFilters(search, choices)
  return match ? match.choices.map(({ label }) => label) : []
}

describe("matchFilters", () => {
  it("reads several filters in any order", () => {
    expect(best("orca urgent")).toEqual(["Orca", "Urgent"])
    expect(best("urgent in orca today")).toEqual(["Urgent", "Orca", "Today"])
  })

  it("reads names with several words, accents and unfinished words", () => {
    expect(best("next 7 days linear")).toEqual(["Next 7 days", "Linear"])
    expect(best("escrituracion urg")).toEqual([
      "Plataforma Escrituración",
      "Urgent",
    ])
    expect(best("to do orca")).toEqual(["To do", "Orca"])
  })

  it("finds nothing when a word is not a filter", () => {
    expect(best("orca invoice")).toEqual([])
    expect(best("show tasks")).toEqual([])
  })
})
