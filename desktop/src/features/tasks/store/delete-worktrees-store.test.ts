import { beforeEach, describe, expect, it } from "vitest"

import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"

const read = useDeleteWorktreesStore.getState

describe("the question about worktrees", () => {
  beforeEach(() =>
    useDeleteWorktreesStore.setState({
      taskIds: [],
      laterTaskIds: [],
      alarmTaskIds: [],
      shownAt: null,
    })
  )

  it("joins the tasks finished before it is shown", () => {
    read().ask(["a"])
    read().ask(["b", "a"])
    expect(read().taskIds).toEqual(["a", "b"])
  })

  it("asks later about the tasks finished while it is shown", () => {
    read().ask(["a"])
    read().show([])
    read().ask(["b"])
    expect(read().taskIds).toEqual(["a"])
    read().close()
    expect(read().taskIds).toEqual(["b"])
    expect(read().shownAt).toBeNull()
    read().close()
    expect(read().taskIds).toEqual([])
  })

  it("remembers which tasks an alarm finished until they are finished here", () => {
    read().ask(["a"])
    read().askFromAlarm(["b"])
    expect(read().taskIds).toEqual(["a", "b"])
    expect(read().alarmTaskIds).toEqual(["b"])
    read().ask(["b"])
    expect(read().alarmTaskIds).toEqual([])
  })
})
