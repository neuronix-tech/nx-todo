import type {
  ResourceState,
  StateGlyph,
  StateMark,
} from "@/features/resources/types/resource-state"
import type { Tone } from "@/lib/colors/tones"
import type { ResourceMetadata } from "@/types/bindings/resources"

import {
  IconAlertTriangle,
  IconCheck,
  IconEye,
  IconGitMerge,
  IconGitPullRequest,
  IconGitPullRequestClosed,
  IconGitPullRequestDraft,
  IconMessageExclamation,
  IconX,
} from "@tabler/icons-react"

interface Stage extends StateGlyph {
  label: string
  isFinished: boolean
}

interface Signal {
  label: string
  tone: Tone
  mark: StateMark
}

const FAILED_CHECKS = ["failure", "error"]
const RUNNING_CHECKS = ["pending", "expected"]
const NO_MARK: StateMark = { kind: "none" }

function stage(metadata: ResourceMetadata): Stage {
  if (metadata.statusKind === "merged")
    return {
      label: "Merged",
      icon: IconGitMerge,
      tone: "violet",
      isFinished: true,
    }
  if (metadata.statusKind === "closed")
    return {
      label: "Closed",
      icon: IconGitPullRequestClosed,
      tone: "red",
      isFinished: true,
    }
  if (metadata.statusLabel === "Draft")
    return {
      label: "Draft",
      icon: IconGitPullRequestDraft,
      tone: "zinc",
      isFinished: false,
    }
  return {
    label: "Open",
    icon: IconGitPullRequest,
    tone: "emerald",
    isFinished: false,
  }
}

function withIcon(label: string, tone: Tone, icon: StateMark): Signal {
  return { label, tone, mark: icon }
}

function signal(metadata: ResourceMetadata): Signal | null {
  const { checks, review, hasConflicts, statusLabel } = metadata
  if (hasConflicts)
    return withIcon("Has conflicts", "red", {
      kind: "icon",
      icon: IconAlertTriangle,
    })
  if (checks && FAILED_CHECKS.includes(checks))
    return withIcon("Checks failing", "red", { kind: "icon", icon: IconX })
  if (review === "changes_requested")
    return withIcon("Changes requested", "orange", {
      kind: "icon",
      icon: IconMessageExclamation,
    })
  if (checks && RUNNING_CHECKS.includes(checks))
    return withIcon("Checks running", "amber", { kind: "wave" })
  if (statusLabel === "Review requested")
    return withIcon("Review requested", "blue", { kind: "icon", icon: IconEye })
  if (review === "approved")
    return withIcon("Approved", "emerald", { kind: "icon", icon: IconCheck })
  if (review === "review_required")
    return withIcon("Waiting for review", "sky", NO_MARK)
  return null
}

export function pullRequestState(metadata: ResourceMetadata): ResourceState {
  const current = stage(metadata)
  const glyph = { icon: current.icon, tone: current.tone }
  const found = current.isFinished ? null : signal(metadata)
  if (!found) {
    return { label: current.label, tone: current.tone, mark: NO_MARK, glyph }
  }
  return { ...found, glyph }
}
