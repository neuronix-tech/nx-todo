export const SHORTCUT_ACTIONS = {
  newTask: { label: "New task", group: "anywhere", keys: "C" },
  search: { label: "Search and commands", group: "anywhere", keys: "Mod+K" },
  undo: { label: "Undo", group: "anywhere", keys: "Mod+Z" },
  nextLayout: { label: "Change layout", group: "anywhere", keys: "V" },
  help: { label: "Keyboard shortcuts", group: "anywhere", keys: "?" },
  openTask: { label: "Open", group: "task", keys: "Enter" },
  openFirstLink: {
    label: "Open its first link",
    group: "task",
    keys: "Mod+Enter",
  },
  openLinks: { label: "Open all its links", group: "task", keys: "O" },
  setStatus: { label: "Status", group: "task", keys: "S" },
  setPriority: { label: "Priority", group: "task", keys: "P" },
  setTags: { label: "Tags", group: "task", keys: "T" },
  setProject: { label: "Project", group: "task", keys: "R" },
  setDueDate: { label: "Due date", group: "task", keys: "D" },
  setBlockers: { label: "Blocked by", group: "task", keys: "B" },
  attachLink: { label: "Attach link", group: "task", keys: "A" },
  deleteTask: { label: "Delete", group: "task", keys: "Backspace" },
} as const

export type ShortcutAction = keyof typeof SHORTCUT_ACTIONS

export function isShortcutAction(value: string): value is ShortcutAction {
  return value in SHORTCUT_ACTIONS
}

export const SHORTCUT_ACTION_IDS =
  Object.keys(SHORTCUT_ACTIONS).filter(isShortcutAction)

export const FIXED_SHORTCUTS = [
  { label: "Toggle sidebar", group: "anywhere", keys: "[" },
  { label: "Move between tasks", group: "task", keys: "↑+↓+←+→" },
] as const
