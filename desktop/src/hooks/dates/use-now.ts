import { useSyncExternalStore } from "react"

const TICK_MS = 15_000

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  timer ??= setInterval(notify, TICK_MS)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    clearInterval(timer)
    timer = undefined
  }
}

function currentTick(): number {
  return Math.floor(Date.now() / TICK_MS) * TICK_MS
}

export function useNow(): Date {
  return new Date(useSyncExternalStore(subscribe, currentTick))
}
