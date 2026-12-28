import { describe, expect, it } from "vitest"

import { buildTask } from "@/features/tasks/fixtures/build-task"
import { suggestChange } from "@/features/tasks/utils/suggest-change"
import type { Status } from "@/types/bindings/workflow"

const statuses: Status[] = [
  {
    id: "parked",
    name: "Inactive",
    color: "zinc",
    category: "inactive",
    position: 0,
  },
  {
    id: "later",
    name: "Backlog",
    color: "zinc",
    category: "backlog",
    position: 0,
  },
  { id: "todo", name: "To do", color: "slate", category: "open", position: 1 },
]
const parked = buildTask({ id: "d", statusId: "parked" })
const later = buildTask({ id: "a", statusId: "later" })
const todo = buildTask({ id: "b", statusId: "todo" })
const finished = buildTask({
  id: "c",
  statusId: "todo",
  finishedWork: { openItem: null },
})

describe("suggestChange", () => {
  it("suggests what the selected tasks most likely need", () => {
    expect(suggestChange([finished], statuses)).toBe("markDone")
    expect(suggestChange([finished, todo], statuses)).toBe("moveToBacklog")
    expect(suggestChange([later], statuses)).toBe("moveToDo")
    expect(suggestChange([parked], statuses)).toBe("moveToDo")
    expect(suggestChange([parked, later], statuses)).toBe("moveToDo")
    expect(suggestChange([later, todo], statuses)).toBe("moveToBacklog")
  })
})
