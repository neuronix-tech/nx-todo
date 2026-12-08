import { useQuery } from "@tanstack/react-query"

import { getGoogleCalendarName } from "@/features/integrations/services/get-google-calendar-name"

export function useGoogleCalendarName(isEnabled: boolean) {
  return useQuery({
    queryKey: ["google-calendar-name"],
    queryFn: getGoogleCalendarName,
    enabled: isEnabled,
  })
}
