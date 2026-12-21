import { beforeEach, describe, expect, it } from "vitest"

import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"

const COLUMNS = [["a", "b"], ["c"]]

function showList(listKey: string, canSelect: boolean) {
  useTaskSelectionStore
    .getState()
    .showList({ listKey, canSelect, columns: COLUMNS, groups: [] })
}

function selected() {
  return [...useTaskSelectionStore.getState().selectedIds]
}

describe("selectNextList", () => {
  beforeEach(() => showList("start", true))

  it("selects every task of the list that opens next", () => {
    useTaskSelectionStore.getState().selectNextList()
    showList("review", true)
    expect(selected()).toEqual(["a", "b", "c"])
  })

  it("is forgotten when the next list cannot select", () => {
    useTaskSelectionStore.getState().selectNextList()
    showList("calendar", false)
    showList("later", true)
    expect(selected()).toEqual([])
  })
})
