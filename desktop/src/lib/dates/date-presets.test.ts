import { describe, expect, it } from "vitest"

import { datePresets } from "@/lib/dates/date-presets"

describe("datePresets", () => {
  it("offers the first day of next month", () => {
    const presets = datePresets(new Date(2026, 11, 20))
    expect(presets.find(({ label }) => label === "Next month")?.value).toBe(
      "2027-01-01"
    )
  })

  it("lists the presets by date", () => {
    const values = datePresets(new Date(2026, 11, 20)).map(({ value }) => value)
    expect(values).toEqual([...values].sort())
  })

  it("keeps one preset for each day", () => {
    const presets = datePresets(new Date(2026, 11, 31))
    const values = presets.map(({ value }) => value)
    expect(new Set(values).size).toBe(values.length)
    expect(presets.map(({ label }) => label)).not.toContain("Next month")
  })

  it("finds a day by the names it leaves out", () => {
    const presets = datePresets(new Date(2026, 11, 26))
    expect(presets.find(({ label }) => label === "Friday")).toEqual({
      label: "Friday",
      value: "2027-01-01",
      keywords: "Next month",
    })
  })
})
