import { runCommand } from "@/services/desktop/run-command"

export function openAlarmTask(taskId: string): Promise<void> {
  return runCommand("open_alarm_task", { taskId })
}
