import { describe, expect, it } from "vitest"

import { describeKeptWorktrees } from "@/features/tasks/utils/describe-kept-worktrees"

const inUse = { title: "second", reason: "The folder is in use." }

describe("describeKeptWorktrees", () => {
  it("names what stayed and what was deleted", () => {
    expect(
      describeKeptWorktrees({ deleted: ["first", "third"], kept: [inUse] })
    ).toEqual({
      title: "1 worktree was not deleted.",
      description: "“second”: The folder is in use. Deleted: “first”, “third”.",
    })
  })

  it("counts several", () => {
    const { title, description } = describeKeptWorktrees({
      deleted: [],
      kept: [inUse, { ...inUse, title: "third" }],
    })
    expect(title).toBe("2 worktrees were not deleted.")
    expect(description).not.toContain("Deleted:")
  })
})
