import { expect, test } from "vitest"

import { scoreText } from "@/lib/search/score-text"

test("forgives typos in long words and none in short ones", () => {
  expect(scoreText("prioirty", "Set priority")).toBeGreaterThan(0.5)
  expect(scoreText("settigns", "Settings")).toBeGreaterThan(0.5)
  expect(scoreText("tag", "Tab")).toBe(0)
})

test("ignores accents and puts the start of the text first", () => {
  expect(scoreText("facturacion", "Facturación de clientes")).toBe(1)
  expect(scoreText("due", "Set due date")).toBeLessThan(
    scoreText("due", "Due date")
  )
})

test("needs every word", () => {
  expect(scoreText("new invoice", "New task")).toBe(0)
})

test("ignores small words", () => {
  expect(scoreText("collapse the projects", "Collapse projects")).toBe(1)
  expect(scoreText("the", "The proposal")).toBe(1)
})
