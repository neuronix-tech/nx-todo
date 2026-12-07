import { describe, expect, it } from "vitest"

import { isTimeToRemind } from "@/features/updates/utils/is-time-to-remind"

const NOW = Date.UTC(2026, 11, 6, 12)
const MINUTE = 60 * 1000

describe("reminding of an update", () => {
  it("offers an update that was never shown", () => {
    expect(
      isTimeToRemind({
        version: "0.2.0",
        offered: null,
        closedAt: null,
        now: NOW,
      })
    ).toBe(true)
  })

  it("does not offer it twice while it is on screen", () => {
    expect(
      isTimeToRemind({
        version: "0.2.0",
        offered: "0.2.0",
        closedAt: null,
        now: NOW,
      })
    ).toBe(false)
  })

  it("replaces an older version that is on screen", () => {
    expect(
      isTimeToRemind({
        version: "0.3.0",
        offered: "0.2.0",
        closedAt: null,
        now: NOW,
      })
    ).toBe(true)
  })

  it.each([
    [1, false],
    [59, false],
    [60, true],
    [180, true],
  ])("%i minutes after it was closed: %s", (minutes, expected) => {
    expect(
      isTimeToRemind({
        version: "0.2.0",
        offered: null,
        closedAt: NOW - minutes * MINUTE,
        now: NOW,
      })
    ).toBe(expected)
  })
})
