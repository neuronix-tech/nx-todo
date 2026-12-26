import { useQueryClient } from "@tanstack/react-query"

import { useNotificationAccess } from "@/features/notifications/queries/use-notification-access"
import { openNotificationSettings } from "@/features/notifications/services/open-notification-settings"
import { requestNotificationAccess } from "@/features/notifications/services/request-notification-access"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { NotificationAccess } from "@/types/bindings/notifications"

import { SettingRow } from "@/components/data-display/setting-rows"
import { Button } from "@/components/ui/button"

const HINTS: Record<NotificationAccess, string> = {
  allowed: "Notifications are on.",
  denied: "Notifications are off. You can turn them on in System Settings.",
  notAsked:
    "Get the priorities of each day, and the messages of your automations.",
  unavailable: "Notifications only work in the installed application.",
}

export function NotificationsRow() {
  const queryClient = useQueryClient()
  const { data: access } = useNotificationAccess()
  const { mutate: request, isPending } = useDesktopMutation(
    requestNotificationAccess,
    {
      onSuccess: (next) =>
        queryClient.setQueryData(["notification-access"], next),
    }
  )
  const { mutate: openSettings } = useDesktopMutation(openNotificationSettings)

  return (
    <SettingRow
      label="Notifications"
      hint={access && HINTS[access]}
      control={
        access === "notAsked" ? (
          <Button
            variant="outline"
            size="sm"
            isLoading={isPending}
            onClick={() => request()}
          >
            Turn on
          </Button>
        ) : (
          access !== "unavailable" && (
            <Button variant="outline" size="sm" onClick={() => openSettings()}>
              Open System Settings
            </Button>
          )
        )
      }
    />
  )
}
