import { useEffect } from "react"

import { checkForUpdate } from "@/features/updates/utils/check-for-update"

const FIRST_CHECK_DELAY_MS = 5000
const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000

export function useUpdateChecks() {
  useEffect(() => {
    if (import.meta.env.DEV) return
    const check = () => void checkForUpdate(false)
    const first = setTimeout(check, FIRST_CHECK_DELAY_MS)
    const later = setInterval(check, CHECK_INTERVAL_MS)
    return () => {
      clearTimeout(first)
      clearInterval(later)
    }
  }, [])
}
