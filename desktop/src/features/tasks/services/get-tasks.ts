import type { Task } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function getTasks(): Promise<Task[]> {
  return runCommand("list_tasks")
}
