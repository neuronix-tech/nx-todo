import { REMIND_AFTER_MS } from "@/features/updates/constants/update-timing"

interface Reminder {
  version: string
  offered: string | null
  closedAt: number | null
  now: number
}

export function isTimeToRemind({ version, offered, closedAt, now }: Reminder) {
  if (offered === version) return false
  if (offered !== null || closedAt === null) return true
  return now - closedAt >= REMIND_AFTER_MS
}
