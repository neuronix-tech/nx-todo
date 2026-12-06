import { useEffect } from "react"

import {
  CHECK_INTERVAL_MS,
  FIRST_CHECK_DELAY_MS,
  REMINDER_TICK_MS,
} from "@/features/updates/constants/update-timing"
import { checkForUpdate } from "@/features/updates/utils/check-for-update"
import { remindUpdate } from "@/features/updates/utils/remind-update"

export function useUpdateChecks() {
  useEffect(() => {
    if (import.meta.env.DEV) return
    const check = () => void checkForUpdate(false)
    const first = setTimeout(check, FIRST_CHECK_DELAY_MS)
    const checks = setInterval(check, CHECK_INTERVAL_MS)
    const reminders = setInterval(remindUpdate, REMINDER_TICK_MS)
    return () => {
      clearTimeout(first)
      clearInterval(checks)
      clearInterval(reminders)
    }
  }, [])
}
