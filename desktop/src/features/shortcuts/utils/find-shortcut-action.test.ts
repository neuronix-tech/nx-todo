import { expect, it } from "vitest"

import { findShortcutAction } from "@/features/shortcuts/utils/find-shortcut-action"

it("finds the action of its default keys", () => {
  expect(findShortcutAction({}, "4")).toBe("showAll")
  expect(findShortcutAction({}, "9")).toBeUndefined()
})

it("prefers the action someone gave the keys to over the default one", () => {
  expect(findShortcutAction({ setStatus: "4" }, "4")).toBe("setStatus")
  expect(findShortcutAction({ showAll: "0", setStatus: "3" }, "3")).toBe(
    "setStatus"
  )
})

it("forgets the default keys of an action that was changed", () => {
  expect(findShortcutAction({ showAll: "0" }, "4")).toBeUndefined()
  expect(findShortcutAction({ showAll: "0" }, "0")).toBe("showAll")
})
