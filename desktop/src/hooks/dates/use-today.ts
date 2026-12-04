import { useSyncExternalStore } from "react"

import { toDateKey } from "@/lib/format/dates"

const CHECK_MS = 30_000

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  timer ??= setInterval(notify, CHECK_MS)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    clearInterval(timer)
    timer = undefined
  }
}

export function useToday(): string {
  return useSyncExternalStore(subscribe, () => toDateKey(new Date()))
}
