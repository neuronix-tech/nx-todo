import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"

import { ContextMenuShortcut } from "@/components/ui/context-menu"

export function TaskMenuShortcut({ action }: { action: ShortcutAction }) {
  return <ContextMenuShortcut>{useShortcutLabel(action)}</ContextMenuShortcut>
}
