import { runCommand } from "@/services/desktop/run-command"

export function askAlarmWorktrees(taskIds: string[]): Promise<void> {
  return runCommand("ask_alarm_worktrees", { taskIds })
}
