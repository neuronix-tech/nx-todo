import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useShortcutLabels } from "@/features/shortcuts/hooks/use-shortcut-labels"

export function useShortcutLabel(action: ShortcutAction): string {
  return useShortcutLabels()(action)
}
