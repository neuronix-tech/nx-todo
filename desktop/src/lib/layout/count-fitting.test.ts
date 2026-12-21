import { expect, test } from "vitest"

import { countFitting } from "@/lib/layout/count-fitting"

const SPACING = { gap: 4, moreWidth: 28 }

test("counts every item when all of them fit exactly", () => {
  expect(countFitting([50, 60, 70], 188, SPACING)).toBe(3)
})

test("keeps room for the count of the rest", () => {
  expect(countFitting([50, 60, 70], 187, SPACING)).toBe(2)
  expect(countFitting([50, 60, 70], 146, SPACING)).toBe(2)
  expect(countFitting([50, 60, 70], 145, SPACING)).toBe(1)
})

test("always keeps the first item", () => {
  expect(countFitting([50, 60], 20, SPACING)).toBe(1)
})
