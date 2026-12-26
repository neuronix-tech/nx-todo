export const SHORTCUT_ACTIONS = {
  newTask: { label: "New task", group: "anywhere", keys: "C" },
  search: { label: "Search and commands", group: "anywhere", keys: "Mod+K" },
  undo: { label: "Undo", group: "anywhere", keys: "Mod+Z" },
  redo: { label: "Redo", group: "anywhere", keys: "Mod+Shift+Z" },
  syncAll: { label: "Sync your apps", group: "anywhere", keys: "Mod+R" },
  nextLayout: { label: "Change layout", group: "anywhere", keys: "Shift+V" },
  help: { label: "Keyboard shortcuts", group: "anywhere", keys: "?" },
  toggleSections: {
    label: "Collapse or expand the sidebar",
    group: "anywhere",
    keys: "Mod+Alt+P",
  },
  searchPage: { label: "Search this page", group: "anywhere", keys: "Mod+F" },
  filter: { label: "Filter", group: "anywhere", keys: "F" },
  showActive: { label: "Show active tasks", group: "anywhere", keys: "1" },
  showBacklog: { label: "Show the backlog", group: "anywhere", keys: "2" },
  showInactive: { label: "Show inactive tasks", group: "anywhere", keys: "3" },
  showAll: { label: "Show all tasks", group: "anywhere", keys: "4" },
  goBack: { label: "Back", group: "pages", keys: "Mod+ArrowLeft" },
  goForward: { label: "Forward", group: "pages", keys: "Mod+ArrowRight" },
  goToTasks: { label: "Tasks", group: "pages", keys: "Mod+1" },
  goToProjects: { label: "Projects", group: "pages", keys: "Mod+2" },
  goToViews: { label: "Views", group: "pages", keys: "Mod+3" },
  goToAutomations: { label: "Automations", group: "pages", keys: "Mod+4" },
  goToIntegrations: { label: "Integrations", group: "pages", keys: "Mod+5" },
  goToSettings: { label: "Settings", group: "pages", keys: "Mod+6" },
  goToAlarms: { label: "Alarms", group: "pages", keys: "Mod+7" },
  openTask: { label: "Open", group: "task", keys: "Enter" },
  quickView: { label: "Quick view", group: "task", keys: "Space" },
  selectTask: { label: "Select", group: "task", keys: "X" },
  selectAll: { label: "Select all", group: "task", keys: "Mod+A" },
  openFirstLink: {
    label: "Open the first linked item",
    group: "task",
    keys: "Mod+Enter",
  },
  openLinks: { label: "Open all linked items", group: "task", keys: "O" },
  setStatus: { label: "Status", group: "task", keys: "S" },
  setPriority: { label: "Priority", group: "task", keys: "P" },
  setTags: { label: "Tags", group: "task", keys: "T" },
  setProject: { label: "Project", group: "task", keys: "R" },
  setDueDate: { label: "Due date", group: "task", keys: "D" },
  setBlockers: { label: "Blocked by", group: "task", keys: "B" },
  setAlarm: { label: "Alarm", group: "task", keys: "L" },
  mergeTask: { label: "Merge with another task", group: "task", keys: "M" },
  attachLink: { label: "Link to an app", group: "task", keys: "A" },
  scheduleTask: { label: "Schedule", group: "task", keys: "Shift+C" },
  moveUp: { label: "Move up", group: "task", keys: "Alt+ArrowUp" },
  moveDown: { label: "Move down", group: "task", keys: "Alt+ArrowDown" },
  moveToTop: {
    label: "Move to the top",
    group: "task",
    keys: "Alt+Shift+ArrowUp",
  },
  moveToBottom: {
    label: "Move to the bottom",
    group: "task",
    keys: "Alt+Shift+ArrowDown",
  },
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
  { label: "Go up one level", group: "pages", keys: "Esc" },
  { label: "Move between tasks", group: "task", keys: "↑+↓+←+→" },
  { label: "Move between tasks by letter", group: "task", keys: "J+K" },
  { label: "Select several", group: "task", keys: "Shift+↑+↓" },
  { label: "Select up to a task", group: "task", keys: "Shift+Click" },
  { label: "Add a task to the selection", group: "task", keys: "Mod+Click" },
  { label: "Clear the selection", group: "task", keys: "Esc" },
  {
    label: "Mark done the merged tasks with a deleted worktree",
    group: "task",
    keys: "Mod+Enter",
  },
  { label: "Open the next or previous task", group: "task", keys: "Mod+↑+↓" },
  { label: "Create the task", group: "newTask", keys: "Mod+Enter" },
  {
    label: "Create it and start another",
    group: "newTask",
    keys: "Mod+Shift+Enter",
  },
  { label: "Expand or shrink", group: "newTask", keys: "Mod+Shift+E" },
  {
    label: "Link to an app",
    group: "newTask",
    keys: "Mod+Shift+A",
  },
] as const
