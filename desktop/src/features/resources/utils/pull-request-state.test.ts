import {
  IconAlertTriangle,
  IconCheck,
  IconGitMerge,
  IconGitPullRequest,
  IconGitPullRequestClosed,
  IconGitPullRequestDraft,
  IconX,
} from "@tabler/icons-react"
import { describe, expect, it } from "vitest"

import { pullRequestState } from "@/features/resources/utils/pull-request-state"
import type { ResourceMetadata } from "@/types/bindings/resources"

function metadata(change: Partial<ResourceMetadata>): ResourceMetadata {
  return {
    containers: [],
    name: null,
    repository: null,
    remote: null,
    branch: null,
    linkedIssue: null,
    path: null,
    agentState: null,
    agentTitle: null,
    agentMessage: null,
    comment: null,
    statusLabel: "Open",
    statusKind: "open",
    checks: null,
    review: null,
    hasConflicts: false,
    scope: null,
    priority: null,
    dueDate: null,
    labels: [],
    timeRange: null,
    ...change,
  }
}

describe("pullRequestState", () => {
  it("shows the lifecycle with the icons and colours of GitHub", () => {
    const cases = [
      [metadata({}), IconGitPullRequest, "emerald", "Open"],
      [
        metadata({ statusLabel: "Draft" }),
        IconGitPullRequestDraft,
        "zinc",
        "Draft",
      ],
      [metadata({ statusKind: "merged" }), IconGitMerge, "violet", "Merged"],
      [
        metadata({ statusKind: "closed" }),
        IconGitPullRequestClosed,
        "red",
        "Closed",
      ],
    ] as const
    for (const [current, icon, tone, label] of cases) {
      const state = pullRequestState(current)
      expect(state.glyph).toEqual({ icon, tone })
      expect(state.label).toBe(label)
      expect(state.mark).toEqual({ kind: "none" })
    }
  })

  it("hides what no longer matters once a pull request is finished", () => {
    const merged = metadata({
      statusKind: "merged",
      checks: "failure",
      hasConflicts: true,
    })
    expect(pullRequestState(merged).label).toBe("Merged")
    expect(pullRequestState(merged).mark).toEqual({ kind: "none" })
  })

  it("puts what blocks the merge before the review", () => {
    const blocked = pullRequestState(
      metadata({ hasConflicts: true, review: "approved" })
    )
    expect(blocked.label).toBe("Has conflicts")
    expect(blocked.mark).toEqual({ kind: "icon", icon: IconAlertTriangle })
    const failing = pullRequestState(
      metadata({ checks: "error", review: "approved" })
    )
    expect(failing.label).toBe("Checks failing")
    expect(failing.mark).toEqual({ kind: "icon", icon: IconX })
    expect(failing.glyph?.icon).toBe(IconGitPullRequest)
  })

  it("moves while checks run, also on a draft", () => {
    const running = pullRequestState(
      metadata({ statusLabel: "Draft", checks: "pending" })
    )
    expect(running.mark).toEqual({ kind: "wave" })
    expect(running.label).toBe("Checks running")
    expect(running.glyph?.icon).toBe(IconGitPullRequestDraft)
  })

  it("shows the review once checks pass", () => {
    const approved = pullRequestState(
      metadata({ checks: "success", review: "approved" })
    )
    expect(approved.label).toBe("Approved")
    expect(approved.mark).toEqual({ kind: "icon", icon: IconCheck })
    const waiting = pullRequestState(
      metadata({ checks: "success", review: "review_required" })
    )
    expect(waiting.label).toBe("Waiting for review")
    expect(waiting.mark).toEqual({ kind: "none" })
  })
})
