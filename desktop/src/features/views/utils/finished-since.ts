import { parseISO, subDays, subMonths } from "date-fns"

import type { FinishedLimit } from "@/types/bindings/preferences"

const NEVER = "9999"
const DAYS_IN_WEEK = 7

export function finishedSince(
  limit: FinishedLimit,
  today: string
): string | null {
  const start = parseISO(today)
  switch (limit) {
    case "all":
      return null
    case "none":
      return NEVER
    case "day":
      return subDays(start, 1).toISOString()
    case "week":
      return subDays(start, DAYS_IN_WEEK).toISOString()
    case "month":
      return subMonths(start, 1).toISOString()
  }
}
