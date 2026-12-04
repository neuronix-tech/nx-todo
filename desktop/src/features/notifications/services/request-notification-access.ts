import type { NotificationAccess } from "@/types/bindings/notifications"
import { runCommand } from "@/services/desktop/run-command"

export function requestNotificationAccess(): Promise<NotificationAccess> {
  return runCommand("request_notification_access")
}
