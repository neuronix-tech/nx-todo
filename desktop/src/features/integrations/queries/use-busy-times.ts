import { useQuery } from "@tanstack/react-query"
import { addDays, startOfDay } from "date-fns"

import { getBusyTimes } from "@/features/integrations/services/get-busy-times"
import type { BusyRange } from "@/features/integrations/types/event-time"

export const BUSY_TIMES_KEY = ["calendar-busy-times"]
const DAYS_AHEAD = 60
const FRESH_MS = 60_000

async function readBusyTimes(): Promise<BusyRange[]> {
  const from = startOfDay(new Date())
  const busy = await getBusyTimes(
    from.toISOString(),
    addDays(from, DAYS_AHEAD).toISOString()
  )
  return busy.map(({ start, end }) => ({
    start: new Date(start),
    end: new Date(end),
  }))
}

export function useBusyTimes(isEnabled: boolean) {
  return useQuery({
    queryKey: BUSY_TIMES_KEY,
    queryFn: readBusyTimes,
    enabled: isEnabled,
    staleTime: FRESH_MS,
    refetchInterval: FRESH_MS,
  })
}
