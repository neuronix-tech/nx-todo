import type { TriggerKind } from "@/types/bindings/automations"

interface TriggerDetail {
  value: TriggerKind
  label: string
  provider: "nx-todo" | "orca" | "linear" | "github"
  valueKind?: "status" | "priority" | "linearStatus"
}

export const TRIGGERS: TriggerDetail[] = [
  { value: "taskCreated", label: "Task is created", provider: "nx-todo" },
  {
    value: "taskStatusChanged",
    label: "Task moves to",
    provider: "nx-todo",
    valueKind: "status",
  },
  {
    value: "taskPriorityChanged",
    label: "Priority becomes",
    provider: "nx-todo",
    valueKind: "priority",
  },
  {
    value: "orcaWorktreeCreated",
    label: "Worktree is created",
    provider: "orca",
  },
  { value: "orcaAgentFinished", label: "Agent finishes", provider: "orca" },
  {
    value: "linearIssueAssigned",
    label: "Issue is assigned to me",
    provider: "linear",
  },
  {
    value: "linearStatusChanged",
    label: "Issue moves to",
    provider: "linear",
    valueKind: "linearStatus",
  },
  {
    value: "githubReviewRequested",
    label: "Review is requested",
    provider: "github",
  },
  {
    value: "githubPullRequestMerged",
    label: "Pull request is merged",
    provider: "github",
  },
]

export function triggerDetail(kind: TriggerKind): TriggerDetail {
  return (
    TRIGGERS.find((trigger) => trigger.value === kind) ?? {
      value: kind,
      label: kind,
      provider: "nx-todo",
    }
  )
}

export function isTriggerKind(value: string): value is TriggerKind {
  return TRIGGERS.some((trigger) => trigger.value === value)
}
