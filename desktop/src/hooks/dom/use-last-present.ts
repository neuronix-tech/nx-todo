import { useState } from "react"

export function useLastPresent<T>(value: T | null | undefined): T | null {
  const [last, setLast] = useState(value ?? null)
  if (value && value !== last) setLast(value)
  return value || last
}
