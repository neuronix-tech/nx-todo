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

  it("reads names typed with or without their spaces", () => {
    expect(best("todo orca")).toEqual(["To do", "Orca"])
    expect(best("orca next7days")).toEqual(["Orca", "Next 7 days"])
    expect(best("needsreview")).toEqual(["Needs review"])
  })

  it("reads all as every task", () => {
    expect(best("all orca to do")).toEqual(["Orca", "To do"])
    expect(matchFilters("all", choices)).toEqual([{ choices: [], score: 1 }])
    expect(matchFilters("all tasks", choices)).toEqual([
      { choices: [], score: 1 },
    ])
  })

  it("finds nothing when a word is not a filter", () => {
    expect(best("orca invoice")).toEqual([])
    expect(best("show tasks")).toEqual([])
  })
})
