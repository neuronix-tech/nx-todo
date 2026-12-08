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
})
