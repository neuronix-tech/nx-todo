import type { ReactNode } from "react"

import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import type { Task } from "@/types/bindings/tasks"

export interface PaletteEntry {
  id: string
  group: string
  icon: ReactNode
  title: string
  context?: string
  keywords?: string
  code?: string
  shortcut?: ShortcutAction
  globalKeys?: string
  task?: Task
  isOnlyForSearch?: boolean
  score?: number
  select: () => void
}
