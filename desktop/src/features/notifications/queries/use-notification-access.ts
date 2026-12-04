import { useQuery } from "@tanstack/react-query"

import { getNotificationAccess } from "@/features/notifications/services/get-notification-access"

export function useNotificationAccess() {
  return useQuery({
    queryKey: ["notification-access"],
    queryFn: getNotificationAccess,
    refetchOnWindowFocus: "always",
  })
}
