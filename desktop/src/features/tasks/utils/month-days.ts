import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns"

const DAYS_IN_WEEK = 7

export function monthDays(month: Date): Date[] {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
  const lastWeek = startOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  return eachDayOfInterval({ start, end: addDays(lastWeek, DAYS_IN_WEEK - 1) })
}
