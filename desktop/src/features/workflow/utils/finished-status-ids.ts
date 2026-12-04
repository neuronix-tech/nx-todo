import type { Status } from "@/types/bindings/workflow"

export function isFinished(status: Status | undefined): boolean {
  return status?.category === "done" || status?.category === "archived"
}

export function finishedStatusIds(statuses: Status[]): Set<string> {
  return new Set(statuses.filter(isFinished).map((status) => status.id))
}
