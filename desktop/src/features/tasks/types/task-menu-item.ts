import type { Icon } from "@tabler/icons-react"

import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"

export interface TaskMenuItem {
  id: string
  label: string
  icon: Icon
  shortcut: ShortcutAction
  isDestructive?: boolean
  run: () => void
}
