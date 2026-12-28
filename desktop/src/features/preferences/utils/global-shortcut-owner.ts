import { GLOBAL_SHORTCUTS } from "@/features/preferences/constants/global-shortcuts"
import type { Preferences } from "@/types/bindings/preferences"

export function globalShortcutOwner(
  preferences: Preferences | undefined,
  keys: string
): string | undefined {
  return GLOBAL_SHORTCUTS.find(
    ({ preference }) => preferences?.[preference] === keys
  )?.label
}
