import { describe, expect, it } from "vitest"

import { describeEventTime } from "@/features/integrations/utils/calendar/describe-event-time"
import { parseEventTime } from "@/features/integrations/utils/calendar/parse-event-time"

const NOW = new Date(2026, 11, 8, 14, 10)

function read(text: string): string | null {
  const time = parseEventTime(text, NOW, [], 60)
  return time && describeEventTime(time, NOW)
}

describe("parseEventTime", () => {
  it("reads a day and a time", () => {
    expect(read("tomorrow 3pm")).toBe("Tomorrow, 3:00 to 4:00 PM")
    expect(read("fri 10:30 for 30m")).toBe("Friday, 10:30 to 11:00 AM")
    expect(read("dec 15 9am 2h")).toBe("Tue, Dec 15, 9:00 to 11:00 AM")
    expect(read("12/20 at noon")).toBe("Sun, Dec 20, 12:00 to 1:00 PM")
  })

  it("guesses working hours for a bare hour", () => {
    expect(read("4")).toBe("Today, 4:00 to 5:00 PM")
    expect(read("9")).toBe("Tomorrow, 9:00 to 10:00 AM")
  })

  it("finds a free hour for a day without a time", () => {
    expect(read("thursday")).toBe("Thursday, 9:00 to 10:00 AM")
    expect(read("today")).toBe("Today, 2:30 to 3:30 PM")
  })

  it("reads all day events and dates of next year", () => {
    expect(read("tomorrow all day")).toBe("Tomorrow, all day")
    expect(read("jan 4 all day")).toBe("Mon, Jan 4, 2027, all day")
  })

  it("ignores text that is not a time", () => {
    expect(read("write the notes")).toBeNull()
    expect(read("25:00")).toBeNull()
  })
})
