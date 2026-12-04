import { describe, expect, it } from "vitest"

import { monthDays } from "@/features/tasks/utils/month-days"

describe("monthDays", () => {
  it("covers whole weeks from Monday to Sunday", () => {
    const days = monthDays(new Date(2026, 11, 4))
    expect(days).toHaveLength(35)
    expect(days[0]?.getDate()).toBe(30)
    expect(days.at(-1)?.getDate()).toBe(3)
  })
})
