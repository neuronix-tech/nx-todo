import type { StepDetail } from "@/features/automations/types/step-detail"
import type { Action, Condition } from "@/types/bindings/automations"

export type ValueKind =
  | "status"
  | "priority"
  | "project"
  | "tag"
  | "app"
  | "repository"
  | "team"
  | "script"
  | "text"
  | "linearStatus"

export type ListValueKind = Exclude<ValueKind, "script" | "text">

export const CONDITIONS: (StepDetail & { kind: Condition["kind"] })[] = [
  { kind: "statusIs", label: "Status is", valueKind: "status" },
  { kind: "priorityIs", label: "Priority is", valueKind: "priority" },
  { kind: "projectIs", label: "Project is", valueKind: "project" },
  { kind: "hasTag", label: "Has tag", valueKind: "tag" },
  { kind: "appIs", label: "Is linked to", valueKind: "app" },
]

export const ACTIONS: (StepDetail & { kind: Action["kind"] })[] = [
  { kind: "setStatus", label: "Move task to", valueKind: "status" },
  { kind: "setPriority", label: "Set priority to", valueKind: "priority" },
  { kind: "setProject", label: "Set project to", valueKind: "project" },
  { kind: "addTag", label: "Add tag", valueKind: "tag" },
  {
    kind: "createWorktree",
    label: "Create worktree in",
    valueKind: "repository",
    provider: "orca",
  },
  {
    kind: "createIssue",
    label: "Create issue in",
    valueKind: "team",
    provider: "linear",
  },
  { kind: "runScript", label: "Run command", valueKind: "script" },
  { kind: "openLinks", label: "Open its linked items", valueKind: null },
  { kind: "notify", label: "Send me a notification", valueKind: null },
]
