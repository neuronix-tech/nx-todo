import type { ResourceState } from "@/features/resources/types/resource-state"
import { pullRequestState } from "@/features/resources/utils/pull-request-state"
import type { Resource } from "@/types/bindings/resources"

import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react"

const AGENT_STATES: Record<string, ResourceState> = {
  working: { label: "Agent working", tone: "amber", mark: { kind: "wave" } },
  done: {
    label: "Agent finished",
    tone: "emerald",
    mark: { kind: "icon", icon: IconCircleCheck },
  },
}

const AGENT_NEEDS_YOU: ResourceState = {
  label: "Agent needs you",
  tone: "red",
  mark: { kind: "icon", icon: IconAlertCircle },
}

export function resourceState(resource: Resource): ResourceState | null {
  const { agentState, statusLabel } = resource.metadata
  if (resource.provider === "orca") {
    if (!agentState) return null
    return AGENT_STATES[agentState] ?? AGENT_NEEDS_YOU
  }
  if (resource.provider === "github" && resource.externalId)
    return pullRequestState(resource.metadata)
  if (!statusLabel) return null
  return { label: statusLabel, tone: "zinc", mark: { kind: "dot" } }
}
