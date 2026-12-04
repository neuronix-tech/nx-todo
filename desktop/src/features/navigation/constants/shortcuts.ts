interface ShortcutGroup {
  title: string
  shortcuts: { label: string; keys: string[] }[]
}

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Anywhere",
    shortcuts: [
      { label: "New task", keys: ["C"] },
      { label: "Search and commands", keys: ["⌘", "K"] },
      { label: "Undo", keys: ["⌘", "Z"] },
      { label: "Board or list", keys: ["V"] },
      { label: "Toggle sidebar", keys: ["["] },
      { label: "Keyboard shortcuts", keys: ["?"] },
    ],
  },
  {
    title: "Selected task",
    shortcuts: [
      { label: "Move between tasks", keys: ["↑", "↓", "←", "→"] },
      { label: "Open", keys: ["↵"] },
      { label: "Open its first link", keys: ["⌘", "↵"] },
      { label: "Open all its links", keys: ["O"] },
      { label: "Status", keys: ["S"] },
      { label: "Priority", keys: ["P"] },
      { label: "Tags", keys: ["T"] },
      { label: "Project", keys: ["R"] },
      { label: "Attach link", keys: ["A"] },
      { label: "Delete", keys: ["⌫"] },
    ],
  },
]
