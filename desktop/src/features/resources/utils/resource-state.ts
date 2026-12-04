import type { Tone } from "@/lib/colors/tones"
import type { Resource } from "@/types/bindings/resources"

interface ResourceState {
  label: string
  tone: Tone
  isLive: boolean
}

const AGENT_STATES: Record<string, ResourceState> = {
  working: { label: "Agent working", tone: "amber", isLive: true },
  done: { label: "Agent finished", tone: "emerald", isLive: false },
}

export function resourceState(resource: Resource): ResourceState | null {
  const { agentState, statusLabel } = resource.metadata
  if (resource.provider === "orca") {
    if (!agentState) return null
    return (
      AGENT_STATES[agentState] ?? {
        label: "Agent needs you",
        tone: "red",
        isLive: false,
      }
    )
  }
  if (!statusLabel) return null
  return { label: statusLabel, tone: "zinc", isLive: false }
}
