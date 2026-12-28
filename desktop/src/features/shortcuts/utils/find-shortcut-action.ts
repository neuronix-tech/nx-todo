import {
  SHORTCUT_ACTION_IDS,
  type ShortcutAction,
} from "@/features/shortcuts/constants/shortcut-actions"
import { shortcutKeys } from "@/features/shortcuts/store/shortcut-store"

export function findShortcutAction(
  custom: Partial<Record<ShortcutAction, string>>,
  keys: string | null
): ShortcutAction | undefined {
  const matching = SHORTCUT_ACTION_IDS.filter(
    (action) => shortcutKeys(custom, action) === keys
  )
  return matching.find((action) => action in custom) ?? matching[0]
}
