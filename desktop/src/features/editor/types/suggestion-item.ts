import type { ReactNode } from "react"

export interface SuggestionItem {
  id: string
  label: string
  icon: ReactNode
  detail?: string
}
