import { useQuery } from "@tanstack/react-query"

import { getAlarmTones } from "@/features/alarms/services/get-alarm-tones"

export function useAlarmTones() {
  return useQuery({ queryKey: ["alarm-tones"], queryFn: getAlarmTones })
}
