import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react"
import { describe, expect, it } from "vitest"

import { buildResource } from "@/features/resources/fixtures/build-resource"
import { resourceState } from "@/features/resources/utils/resource-state"

function worktree(agentState: string | null) {
  const resource = buildResource("orca")
  return { ...resource, metadata: { ...resource.metadata, agentState } }
}

describe("resourceState", () => {
  it("shows what the agent of a worktree is doing with an icon", () => {
    expect(resourceState(worktree("working"))?.mark).toEqual({ kind: "wave" })
    expect(resourceState(worktree("done"))).toEqual({
      label: "Agent finished",
      tone: "emerald",
      mark: { kind: "icon", icon: IconCircleCheck },
    })
    expect(resourceState(worktree("waiting"))).toEqual({
      label: "Agent needs you",
      tone: "red",
      mark: { kind: "icon", icon: IconAlertCircle },
    })
    expect(resourceState(worktree(null))).toBeNull()
  })

  it("says that an item was deleted, whatever its last state was", () => {
    const endedAt = "2026-01-01T00:00:00.000Z"
    expect(resourceState({ ...worktree("working"), endedAt })).toEqual({
      label: "Worktree deleted",
      tone: "red",
      mark: { kind: "none" },
    })
    expect(resourceState({ ...buildResource("linear"), endedAt })?.label).toBe(
      "Issue deleted"
    )
  })
})
