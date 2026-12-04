import { useState } from "react"
import { useLocation, useNavigationType } from "react-router"

function readPosition(): number {
  const state: unknown = window.history.state
  return typeof state === "object" &&
    state !== null &&
    "idx" in state &&
    typeof state.idx === "number"
    ? state.idx
    : 0
}

export function useHistoryPosition() {
  useLocation()
  const type = useNavigationType()
  const position = readPosition()
  const [last, setLast] = useState(position)
  if (type === "PUSH" && last !== position) setLast(position)

  return { canGoBack: position > 0, canGoForward: position < last }
}
