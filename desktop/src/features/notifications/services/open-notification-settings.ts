import { runCommand } from "@/services/desktop/run-command"

export function openNotificationSettings(): Promise<void> {
  return runCommand("open_notification_settings")
}
