import type { Status } from "@/types/bindings/workflow"
import { runCommand } from "@/services/desktop/run-command"

export function getStatuses(): Promise<Status[]> {
  return runCommand("list_statuses")
}
