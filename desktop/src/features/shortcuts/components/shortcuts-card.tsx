import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { recordGlobalShortcut } from "@/features/preferences/services/record-global-shortcut"
import { globalShortcutOwner } from "@/features/preferences/utils/global-shortcut-owner"
import {
  SHORTCUT_ACTION_IDS,
  SHORTCUT_ACTIONS,
  type ShortcutAction,
} from "@/features/shortcuts/constants/shortcut-actions"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { eventKeys } from "@/features/shortcuts/utils/event-keys"

import { errorToast } from "@/components/feedback/form-toast"
import { ShortcutRecorder } from "@/features/shortcuts/components/shortcut-recorder"

export function ShortcutsCard() {
  const { custom, setShortcut } = useShortcutStore()
  const { data: preferences } = usePreferences()

  function findOwner(action: ShortcutAction, keys: string) {
    const globalOwner = globalShortcutOwner(preferences, keys)
    if (globalOwner) return globalOwner
    const owner = SHORTCUT_ACTION_IDS.find(
      (other) => other !== action && shortcutKeys(custom, other) === keys
    )
    return owner && SHORTCUT_ACTIONS[owner].label
  }

  function handleRecord(action: ShortcutAction, keys: string) {
    const owner = findOwner(action, keys)
    if (owner) {
      errorToast(`“${owner}” already uses this shortcut. Choose another one.`)
      return
    }
    setShortcut(action, keys)
  }

  return (
    <ul className="grid grid-cols-2 gap-x-8 rounded-lg border bg-card px-5 py-2">
      {SHORTCUT_ACTION_IDS.map((action) => (
        <li
          key={action}
          className="flex h-10 items-center justify-between gap-4 text-xs font-medium"
        >
          {SHORTCUT_ACTIONS[action].label}
          <ShortcutRecorder
            label={SHORTCUT_ACTIONS[action].label}
            keys={shortcutKeys(custom, action)}
            readKeys={eventKeys}
            onRecord={(keys) => handleRecord(action, keys)}
            listenOutside={recordGlobalShortcut}
          />
        </li>
      ))}
    </ul>
  )
}
