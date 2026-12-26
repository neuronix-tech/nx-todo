import { useEffect, useRef } from "react"

export function useWindowFocus(isListening: boolean, onFocus: () => void) {
  const latest = useRef(onFocus)
  useEffect(() => {
    latest.current = onFocus
  })

  useEffect(() => {
    if (!isListening) return
    function handleFocus() {
      latest.current()
    }
    window.addEventListener("focus", handleFocus)
    return () => window.removeEventListener("focus", handleFocus)
  }, [isListening])
}
