import { describe, expect, it } from "vitest"

import { findFreeSlot } from "@/features/integrations/utils/calendar/find-free-slot"
import { suggestEventTimes } from "@/features/integrations/utils/calendar/suggest-event-times"

const NOW = new Date(2026, 11, 8, 14, 10)

function at(hour: number, minute = 0, date = 8): Date {
  return new Date(2026, 11, date, hour, minute)
}

describe("findFreeSlot", () => {
  it("starts at the next half hour and skips busy times", () => {
    const busy = [{ start: at(14, 0), end: at(15, 30) }]
    expect(findFreeSlot(NOW, NOW, busy, 60)?.start).toEqual(at(15, 30))
  })

  it("stays inside working hours", () => {
    const busy = [{ start: at(14, 0), end: at(17, 30) }]
    expect(findFreeSlot(NOW, NOW, busy, 60)).toBeNull()
    expect(findFreeSlot(at(0, 0, 9), NOW, [], 60)?.start).toEqual(at(9, 0, 9))
  })
})

describe("suggestEventTimes", () => {
  it("offers the next free hour first and the due date after it", () => {
    const options = suggestEventTimes({
      text: "",
      now: NOW,
      busy: [],
      dueDate: "2026-12-11",
    })
    expect(options.map(({ label }) => label)).toEqual([
      "Today, 2:30 to 3:30 PM",
      "Friday, 9:00 to 10:00 AM",
      "Tomorrow, 9:00 to 10:00 AM",
      "Friday, all day",
    ])
  })

  it("warns when a typed time overlaps another event", () => {
    const [option] = suggestEventTimes({
      text: "3pm",
      now: NOW,
      busy: [{ start: at(15, 0), end: at(15, 30) }],
      dueDate: null,
    })
    expect(option?.detail).toBe("You have another event then")
  })
})

describe("suggestEventTimes with another length", () => {
  it("keeps the length of an event that moves", () => {
    const [option] = suggestEventTimes({
      text: "fri 10am",
      now: NOW,
      busy: [],
      dueDate: null,
      minutes: 30,
    })
    expect(option?.label).toBe("Friday, 10:00 to 10:30 AM")
  })
})
