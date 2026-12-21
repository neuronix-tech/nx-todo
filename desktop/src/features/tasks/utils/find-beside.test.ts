import { describe, expect, it } from "vitest"

import { findBeside } from "@/features/tasks/utils/find-beside"

const spans = new Map([
  ["tall", { top: 0, bottom: 300 }],
  ["short", { top: 310, bottom: 400 }],
  ["last", { top: 410, bottom: 500 }],
])

describe("findBeside", () => {
  it("picks the task that covers the level", () => {
    expect(findBeside(["tall", "short", "last"], 250, spans)).toBe("tall")
    expect(findBeside(["tall", "short", "last"], 350, spans)).toBe("short")
  })

  it("picks the closest task when none covers the level", () => {
    expect(findBeside(["tall", "short", "last"], 405, spans)).toBe("short")
    expect(findBeside(["tall", "short"], 900, spans)).toBe("short")
  })

  it("skips tasks that are not on screen", () => {
    expect(findBeside(["hidden", "last"], 0, spans)).toBe("last")
    expect(findBeside(["hidden"], 0, spans)).toBeNull()
  })
})
