import { differenceInSeconds } from "date-fns"

const MINUTE = 60
const HOUR = 60
const DAY = 24 * HOUR

export function timeLeft(at: Date, now: Date): string {
  const seconds = differenceInSeconds(at, now)
  if (seconds < MINUTE) return "in less than a minute"
  const minutes = Math.round(seconds / MINUTE)
  if (minutes < HOUR) return `in ${minutes} min`
  if (minutes < DAY) {
    const hours = Math.floor(minutes / HOUR)
    const rest = minutes % HOUR
    return rest === 0 ? `in ${hours} h` : `in ${hours} h ${rest} min`
  }
  const days = Math.round(minutes / DAY)
  return days === 1 ? "in 1 day" : `in ${days} days`
}
