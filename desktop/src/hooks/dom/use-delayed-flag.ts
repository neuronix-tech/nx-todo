import { useEffect, useState } from "react"

export const LOADING_INDICATOR_DELAY_MS = 200

export const SWITCH_INDICATOR_DELAY_MS = 500

export function useDelayedFlag(
  active: boolean,
  delayMs: number = LOADING_INDICATOR_DELAY_MS
): boolean {
  const [show, setShow] = useState(false)

  if (!active && show) setShow(false)

  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => setShow(true), delayMs)
    return () => clearTimeout(timer)
  }, [active, delayMs])

  return show && active
}
