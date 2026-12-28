import type { GlobalShortcut } from "@/types/bindings/preferences"

export interface GlobalShortcutOption {
  shortcut: GlobalShortcut
  preference: "captureShortcut" | "openShortcut" | "focusShortcut"
  label: string
  hint: string
}

export const GLOBAL_SHORTCUTS: GlobalShortcutOption[] = [
  {
    shortcut: "capture",
    preference: "captureShortcut",
    label: "Quick capture",
    hint: "Press this shortcut in any application to create a task on the display where the mouse is. Press it again there to hide the form.",
  },
  {
    shortcut: "open",
    preference: "openShortcut",
    label: "Open nx-todo",
    hint: "Press this shortcut in any application to open nx-todo on the display where the mouse is. Press it again there to hide nx-todo.",
  },
  {
    shortcut: "focus",
    preference: "focusShortcut",
    label: "Focus list",
    hint: "Press this shortcut in any application to write what you are focusing on, in the top right corner of the display where the mouse is. Press it again to hide the list.",
  },
]
