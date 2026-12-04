import type { NewTask } from "@/types/bindings/tasks"
import { runCommand } from "@/services/desktop/run-command"

export function createTask(input: NewTask): Promise<string> {
  return runCommand("create_task", { input })
}
