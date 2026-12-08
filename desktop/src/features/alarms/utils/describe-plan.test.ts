import { describe, expect, it } from "vitest"

import { describePlan } from "@/features/alarms/utils/describe-plan"
import { nextRing } from "@/features/alarms/utils/next-ring"
import { timeLeft } from "@/features/alarms/utils/time-left"

const NOW = new Date(2026, 11, 7, 10, 0)

describe("describePlan", () => {
  it("names the day and the time", () => {
    expect(
      describePlan({ time: "17:00", date: "2026-12-07", repeatDays: 0 }, NOW)
    ).toBe("Today at 5:00 PM")
    expect(
      describePlan({ time: "09:00", date: "2026-12-08", repeatDays: 0 }, NOW)
    ).toBe("Tomorrow at 9:00 AM")
    expect(
      describePlan({ time: "09:00", date: "2026-12-11", repeatDays: 0 }, NOW)
    ).toBe("Friday at 9:00 AM")
    expect(
      describePlan({ time: "09:00", date: "2026-12-24", repeatDays: 0 }, NOW)
    ).toBe("Dec 24 at 9:00 AM")
    expect(
      describePlan({ time: "09:00", date: "2027-01-03", repeatDays: 0 }, NOW)
    ).toBe("Jan 3, 2027 at 9:00 AM")
  })

  it("names the days it repeats on", () => {
    expect(
      describePlan({ time: "07:00", date: null, repeatDays: 127 }, NOW)
    ).toBe("Every day at 7:00 AM")
    expect(
      describePlan({ time: "07:00", date: null, repeatDays: 62 }, NOW)
    ).toBe("Weekdays at 7:00 AM")
    expect(
      describePlan({ time: "07:00", date: null, repeatDays: 2 }, NOW)
    ).toBe("Every Monday at 7:00 AM")
    expect(
      describePlan({ time: "18:00", date: null, repeatDays: 42 }, NOW)
    ).toBe("Every Mon, Wed and Fri at 6:00 PM")
  })
})

describe("nextRing", () => {
  it("finds the next repeating day", () => {
    expect(nextRing({ time: "08:00", date: null, repeatDays: 2 }, NOW)).toEqual(
      new Date(2026, 11, 14, 8, 0)
    )
    expect(nextRing({ time: "08:00", date: null, repeatDays: 0 }, NOW)).toEqual(
      new Date(2026, 11, 8, 8, 0)
    )
    expect(
      nextRing({ time: "08:00", date: "2026-12-07", repeatDays: 0 }, NOW)
    ).toBeNull()
  })
})

describe("timeLeft", () => {
  it("says how long until it rings", () => {
    expect(timeLeft(new Date(2026, 11, 7, 10, 0, 20), NOW)).toBe(
      "in less than a minute"
    )
    expect(timeLeft(new Date(2026, 11, 7, 10, 12), NOW)).toBe("in 12 min")
    expect(timeLeft(new Date(2026, 11, 7, 13, 0), NOW)).toBe("in 3 h")
    expect(timeLeft(new Date(2026, 11, 7, 13, 20), NOW)).toBe("in 3 h 20 min")
    expect(timeLeft(new Date(2026, 11, 9, 10, 0), NOW)).toBe("in 2 days")
  })
})
