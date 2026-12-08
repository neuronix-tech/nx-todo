import { useQuery } from "@tanstack/react-query"

import { getAlarmSound } from "@/features/alarms/services/get-alarm-sound"

export function useAlarmSound() {
  return useQuery({ queryKey: ["alarm-sound"], queryFn: getAlarmSound })
}
