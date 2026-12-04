import { useQueryClient } from "@tanstack/react-query"

import { useNotificationAccess } from "@/features/notifications/queries/use-notification-access"
import { openNotificationSettings } from "@/features/notifications/services/open-notification-settings"
import { requestNotificationAccess } from "@/features/notifications/services/request-notification-access"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { NotificationAccess } from "@/types/bindings/notifications"

import { SettingRow } from "@/components/data-display/setting-rows"
import { Button } from "@/components/ui/button"

const HINTS: Record<NotificationAccess, string> = {
  allowed: "On. Automations can notify you.",
  denied: "Off. Turn them on in System Settings.",
  notAsked: "Let automations notify you.",
  unavailable: "Only available in the installed application.",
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
              System Settings
            </Button>
          )
        )
      }
    />
  )
}
