import { expect, test } from "vitest"

import { rankEntries } from "@/features/navigation/utils/rank-entries"

function entry(title: string, code = "", group = "All") {
  return { id: title, group, icon: null, title, code, select: () => undefined }
}

function titles(entries: ReturnType<typeof entry>[], search: string) {
  return rankEntries(entries, search).flatMap((group) =>
    group.entries.map((current) => current.title)
  )
}

const ENTRIES = [
  entry("Set due date", "TA06", "Task"),
  entry("Show late", "VI10"),
  entry("New task", "TA01"),
]

test("never puts a typo before the word that was typed", () => {
  expect(titles(ENTRIES, "late")).toEqual(["Show late"])
})

test("runs exactly the code that was typed", () => {
  expect(titles(ENTRIES, "ta06")[0]).toBe("Set due date")
})

test("keeps the given order when nothing is typed", () => {
  expect(titles(ENTRIES, "")).toEqual(["Set due date", "Show late", "New task"])
})
