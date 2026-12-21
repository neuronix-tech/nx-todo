import { describe, expect, it } from "vitest"

import type { TaskSelection } from "@/features/tasks/types/task-selection"
import {
  EMPTY_SELECTION,
  keepShown,
  selectAll,
  selectUpTo,
  stepSelection,
  toggleAll,
  toggleSelected,
} from "@/features/tasks/utils/selection/select-tasks"

const ORDER = ["a", "b", "c", "d", "e", "f", "g", "h"]

interface Place {
  selection: TaskSelection
  highlightedId: string
}

function ids({ selectedIds }: TaskSelection) {
  return ORDER.filter((id) => selectedIds.has(id)).join("")
}

function start(highlightedId: string, selection = EMPTY_SELECTION): Place {
  return { selection, highlightedId }
}

function press(place: Place, keys: string): Place {
  return [...keys].reduce((current, key) => {
    const index = ORDER.indexOf(current.highlightedId)
    const move = key === "v" ? 1 : -1
    const nextId = ORDER[index + move] ?? current.highlightedId
    return stepSelection(current.selection, current.highlightedId, nextId)
  }, place)
}

function toggle(selection: TaskSelection, keys: string) {
  return [...keys].reduce(toggleSelected, selection)
}

function seen({ selection, highlightedId }: Place) {
  return `${ids(selection)} at ${highlightedId}`
}

describe("selecting with shift and the arrows", () => {
  it("first selects the highlighted task without moving", () => {
    expect(seen(press(start("c"), "v"))).toBe("c at c")
    expect(seen(press(start("c"), "^"))).toBe("c at c")
  })

  it("adds the next task and takes it back when going back", () => {
    const down = press(start("c"), "vv")
    expect(seen(down)).toBe("cd at d")
    expect(seen(press(down, "^"))).toBe("c at c")
    expect(seen(press(down, "^^^"))).toBe("abc at a")
    expect(seen(press(down, "^^^^"))).toBe("abc at a")
    expect(seen(press(down, "^^^^v"))).toBe("bc at b")
  })

  it("selects both tasks when the highlighted one is not selected", () => {
    const place = start("c", toggle(EMPTY_SELECTION, "e"))
    expect(seen(press(place, "v"))).toBe("cde at d")
  })

  it("deselects the task it leaves when the next one is selected", () => {
    const place = start("c", toggle(EMPTY_SELECTION, "e"))
    expect(seen(press(place, "vv"))).toBe("ce at e")
    expect(seen(press(place, "vvvv"))).toBe("cefg at g")
    expect(seen(press(place, "vvvv^^"))).toBe("ce at e")
    expect(seen(press(place, "vvvv^^^"))).toBe("cde at d")
    expect(seen(press(place, "vvvv^^^^"))).toBe("ce at c")
  })

  it("only moves when the task it leaves is not selected", () => {
    const place = start("c", toggle(EMPTY_SELECTION, "d"))
    expect(seen(press(place, "v"))).toBe("d at d")
  })
})

describe("selecting with clicks", () => {
  it("toggles one task and leaves the others", () => {
    expect(ids(toggle(EMPTY_SELECTION, "bd"))).toBe("bd")
    expect(ids(toggle(EMPTY_SELECTION, "bdb"))).toBe("d")
  })

  it("selects from the last toggled task and keeps the others", () => {
    const two = toggle(EMPTY_SELECTION, "fc")
    const up = selectUpTo(two, ORDER, "b")
    expect(ids(up)).toBe("bcf")
    expect(ids(selectUpTo(up, ORDER, "d"))).toBe("cdf")
  })

  it("replaces the last range and keeps what the keys selected", () => {
    const keys = press(start("c"), "vvv")
    const range = selectUpTo(keys.selection, ORDER, "g")
    expect(ids(range)).toBe("cdefg")
    expect(ids(selectUpTo(range, ORDER, "b"))).toBe("bc")
  })

  it("starts from a toggled task even after the keys add others", () => {
    const place = start("b", toggle(EMPTY_SELECTION, "e"))
    const keys = press(place, "v")
    expect(ids(keys.selection)).toBe("bce")
    expect(ids(selectUpTo(keys.selection, ORDER, "g"))).toBe("bcefg")
  })

  it("starts from a task that was just deselected", () => {
    const range = selectUpTo(toggle(EMPTY_SELECTION, "c"), ORDER, "f")
    const without = toggleSelected(range, "d")
    expect(ids(without)).toBe("cef")
    expect(ids(selectUpTo(without, ORDER, "h"))).toBe("cdefgh")
  })

  it("selects only the clicked task when nothing was toggled", () => {
    expect(ids(selectUpTo(EMPTY_SELECTION, ORDER, "d"))).toBe("d")
  })
})

describe("keeping the selection", () => {
  it("selects everything shown", () => {
    expect(ids(selectAll(ORDER))).toBe(ORDER.join(""))
  })

  it("clears everything when everything was already selected", () => {
    const some = toggle(EMPTY_SELECTION, "b")
    const all = toggleAll(some, ORDER)
    expect(ids(all)).toBe(ORDER.join(""))
    expect(ids(toggleAll(all, ORDER))).toBe("")
  })

  it("drops the tasks that are no longer shown", () => {
    const range = selectUpTo(toggle(EMPTY_SELECTION, "b"), ORDER, "e")
    const kept = keepShown(range, ["a", "c", "d", "e"])
    expect(ids(kept)).toBe("cde")
    expect(kept.anchorId).toBeNull()
  })
})
