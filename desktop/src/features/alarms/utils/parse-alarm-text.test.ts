import { describe, expect, it } from "vitest"

import { parseAlarmText } from "@/features/alarms/utils/parse-alarm-text"

const NOW = new Date(2026, 11, 7, 10, 0, 20)

function plan(text: string) {
  return parseAlarmText(text, NOW)
}

describe("parseAlarmText", () => {
  it("reads times from now", () => {
    expect(plan("10 min")).toEqual({
      time: "10:10",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("in 2 hours")).toEqual({
      time: "12:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("in an hour")).toEqual({
      time: "11:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("in half an hour")).toEqual({
      time: "10:30",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("1h30m")).toEqual({
      time: "11:30",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("15m")).toEqual({
      time: "10:15",
      date: "2026-12-07",
      repeatDays: 0,
    })
  })

  it("reads a time of day as the next time it comes", () => {
    expect(plan("5pm")).toEqual({
      time: "17:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("5:30 p.m.")).toEqual({
      time: "17:30",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("17:45")).toEqual({
      time: "17:45",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("9am")).toEqual({
      time: "09:00",
      date: "2026-12-08",
      repeatDays: 0,
    })
    expect(plan("at 3")).toEqual({
      time: "15:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("11")).toEqual({
      time: "11:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("noon")).toEqual({
      time: "12:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
  })

  it("reads days", () => {
    expect(plan("tomorrow")).toEqual({
      time: "09:00",
      date: "2026-12-08",
      repeatDays: 0,
    })
    expect(plan("tomorrow 8")).toEqual({
      time: "08:00",
      date: "2026-12-08",
      repeatDays: 0,
    })
    expect(plan("tomorrow at 4")).toEqual({
      time: "16:00",
      date: "2026-12-08",
      repeatDays: 0,
    })
    expect(plan("tonight")).toEqual({
      time: "20:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("this evening")).toEqual({
      time: "18:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
    expect(plan("tomorrow morning")).toEqual({
      time: "09:00",
      date: "2026-12-08",
      repeatDays: 0,
    })
    expect(plan("friday 2:15pm")).toEqual({
      time: "14:15",
      date: "2026-12-11",
      repeatDays: 0,
    })
    expect(plan("monday 9am")).toEqual({
      time: "09:00",
      date: "2026-12-14",
      repeatDays: 0,
    })
    expect(plan("dec 24 10am")).toEqual({
      time: "10:00",
      date: "2026-12-24",
      repeatDays: 0,
    })
    expect(plan("3rd january")).toEqual({
      time: "09:00",
      date: "2027-01-03",
      repeatDays: 0,
    })
    expect(plan("2027-02-01 7:00")).toEqual({
      time: "07:00",
      date: "2027-02-01",
      repeatDays: 0,
    })
  })

  it("keeps an explicit time today even when it has passed", () => {
    expect(plan("today 8am")).toEqual({
      time: "08:00",
      date: "2026-12-07",
      repeatDays: 0,
    })
  })

  it("reads repeating alarms", () => {
    expect(plan("every day 7am")).toEqual({
      time: "07:00",
      date: null,
      repeatDays: 127,
    })
    expect(plan("daily")).toEqual({
      time: "09:00",
      date: null,
      repeatDays: 127,
    })
    expect(plan("weekdays 8:30")).toEqual({
      time: "08:30",
      date: null,
      repeatDays: 62,
    })
    expect(plan("weekends at 10")).toEqual({
      time: "10:00",
      date: null,
      repeatDays: 65,
    })
    expect(plan("every mon, wed and fri 6pm")).toEqual({
      time: "18:00",
      date: null,
      repeatDays: 42,
    })
    expect(plan("tuesdays 9")).toEqual({
      time: "09:00",
      date: null,
      repeatDays: 4,
    })
  })

  it("refuses what it does not understand", () => {
    expect(plan("")).toBeNull()
    expect(plan("call mom")).toBeNull()
    expect(plan("25:00")).toBeNull()
    expect(plan("13pm")).toBeNull()
    expect(plan("feb 30")).toBeNull()
  })
})
