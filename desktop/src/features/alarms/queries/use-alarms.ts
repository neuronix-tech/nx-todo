import { useQuery } from "@tanstack/react-query"

import { getAlarms } from "@/features/alarms/services/get-alarms"

export function useAlarms() {
  return useQuery({ queryKey: ["alarms"], queryFn: getAlarms })
}
