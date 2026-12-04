import type { ActivityEntry } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function getActivity(taskId: string): Promise<ActivityEntry[]> {
  return runCommand("list_activity", { taskId })
}
