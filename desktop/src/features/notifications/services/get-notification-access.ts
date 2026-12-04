import type { NotificationAccess } from "@/types/bindings/notifications"
import { runCommand } from "@/services/desktop/run-command"

export function getNotificationAccess(): Promise<NotificationAccess> {
  return runCommand("get_notification_access")
}
