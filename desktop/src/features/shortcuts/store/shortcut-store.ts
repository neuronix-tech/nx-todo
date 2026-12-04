import { create } from "zustand"
import { persist } from "zustand/middleware"

import {
  SHORTCUT_ACTIONS,
  type ShortcutAction,
} from "@/features/shortcuts/constants/shortcut-actions"

interface ShortcutState {
  custom: Partial<Record<ShortcutAction, string>>
  setShortcut: (action: ShortcutAction, keys: string) => void
  resetShortcuts: () => void
}

export const useShortcutStore = create<ShortcutState>()(
  persist(
    (set) => ({
      custom: {},
      setShortcut: (action, keys) =>
        set(({ custom }) => ({ custom: { ...custom, [action]: keys } })),
      resetShortcuts: () => set({ custom: {} }),
    }),
    { name: "nx-todo-shortcuts" }
  )
)

export function shortcutKeys(
  custom: ShortcutState["custom"],
  action: ShortcutAction
): string {
  return custom[action] ?? SHORTCUT_ACTIONS[action].keys
}
