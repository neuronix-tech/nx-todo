import { describe, expect, it } from "vitest"

import { hasTabs, isInTab, pageTab } from "@/features/views/utils/page-tabs"

describe("hasTabs", () => {
  it("has them where the page does not fix the status", () => {
    for (const path of [
      "/",
      "/projects/a",
      "/tags/a",
      "/priority/high",
      "/apps/orca",
    ]) {
      expect(hasTabs(path)).toBe(true)
    }
    for (const path of [
      "/status/done",
      "/due/today",
      "/views/a",
      "/show/a",
      "/work/finished",
    ]) {
      expect(hasTabs(path)).toBe(false)
    }
  })
})

describe("pageTab", () => {
  it("starts in Active and remembers the last one of each page", () => {
    const tabs = { "/projects/a": "backlog" as const }
    expect(pageTab("/", tabs)).toBe("active")
    expect(pageTab("/projects/a", tabs)).toBe("backlog")
    expect(pageTab("/status/done", tabs)).toBeNull()
  })
})

describe("isInTab", () => {
  it("shows work that is open in Active and everything in All tasks", () => {
    expect(isInTab("active", "active")).toBe(true)
    expect(isInTab("open", "active")).toBe(true)
    expect(isInTab("backlog", "active")).toBe(false)
    expect(isInTab("done", "active")).toBe(false)
    expect(isInTab("backlog", "backlog")).toBe(true)
    expect(isInTab("inactive", "active")).toBe(false)
    expect(isInTab("inactive", "backlog")).toBe(false)
    expect(isInTab("inactive", "inactive")).toBe(true)
    expect(isInTab("backlog", "inactive")).toBe(false)
    expect(isInTab("inactive", "all")).toBe(true)
    expect(isInTab("canceled", "all")).toBe(true)
    expect(isInTab("done", null)).toBe(true)
  })
})
