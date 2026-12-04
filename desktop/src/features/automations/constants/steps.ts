import type { Action, Condition } from "@/types/bindings/automations"

export type ValueKind =
  | "status"
  | "priority"
  | "project"
  | "tag"
  | "source"
  | "repository"
  | "team"
  | "script"
  | "linearStatus"

export type ListValueKind = Exclude<ValueKind, "script">

interface StepDetail<Kind extends string> {
  kind: Kind
  label: string
  valueKind: ValueKind | null
}

export const CONDITIONS: StepDetail<Condition["kind"]>[] = [
  { kind: "statusIs", label: "Status is", valueKind: "status" },
  { kind: "priorityIs", label: "Priority is", valueKind: "priority" },
  { kind: "projectIs", label: "Project is", valueKind: "project" },
  { kind: "hasTag", label: "Has tag", valueKind: "tag" },
  { kind: "sourceIs", label: "Comes from", valueKind: "source" },
]

export const ACTIONS: StepDetail<Action["kind"]>[] = [
  { kind: "setStatus", label: "Move task to", valueKind: "status" },
  { kind: "setPriority", label: "Set priority to", valueKind: "priority" },
  { kind: "setProject", label: "Set project to", valueKind: "project" },
  { kind: "addTag", label: "Add tag", valueKind: "tag" },
  {
    kind: "createWorktree",
    label: "Create worktree in",
    valueKind: "repository",
  },
  { kind: "createIssue", label: "Create issue in", valueKind: "team" },
  { kind: "runScript", label: "Run command", valueKind: "script" },
  { kind: "openLinks", label: "Open its links", valueKind: null },
  { kind: "notify", label: "Notify me", valueKind: null },
]
