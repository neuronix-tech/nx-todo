import { useRef, type KeyboardEvent, type ReactNode } from "react"

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

export function AlarmList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const move = MOVES[event.key]
    if (!move) return
    const rows = [
      ...(list.current?.querySelectorAll<HTMLElement>("[data-alarm-main]") ??
        []),
    ]
    const current = rows.findIndex((row) => row === document.activeElement)
    if (current === -1) return
    event.preventDefault()
    rows[Math.min(Math.max(current + move, 0), rows.length - 1)]?.focus()
  }

  return (
    <ul
      ref={list}
      onKeyDown={handleKeyDown}
      className="divide-y overflow-hidden rounded-lg border bg-card"
    >
      {children}
    </ul>
  )
}
