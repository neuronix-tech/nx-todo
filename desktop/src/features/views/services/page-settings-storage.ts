import type { StateStorage } from "zustand/middleware"

import { runCommand } from "@/services/desktop/run-command"

const FORMER_PAGES = "nx-todo-page-filters"
const FORMER_LAYOUT = "nx-todo-layout"
const LAYOUT = /"layout":"\w+"/

function readFormerSettings(): string | null {
  const pages = localStorage.getItem(FORMER_PAGES)
  const layout = LAYOUT.exec(localStorage.getItem(FORMER_LAYOUT) ?? "")?.[0]
  return layout && pages ? pages.replaceAll(/"layout":"\w+"/g, layout) : pages
}

let lastSave = Promise.resolve()

export const pageSettingsStorage: StateStorage = {
  getItem: async () =>
    (await runCommand<string | null>("read_page_settings")) ??
    readFormerSettings(),
  setItem: (_, settings) => {
    lastSave = lastSave
      .catch(() => undefined)
      .then(() => runCommand("save_page_settings", { settings }))
    return lastSave
  },
  removeItem: () => undefined,
}
