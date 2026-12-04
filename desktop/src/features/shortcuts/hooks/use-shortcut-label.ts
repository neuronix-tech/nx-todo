import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { keySymbols } from "@/features/shortcuts/utils/key-symbols"

export function useShortcutLabel(action: ShortcutAction): string {
  const custom = useShortcutStore((state) => state.custom)
  return keySymbols(shortcutKeys(custom, action)).join("")
}
