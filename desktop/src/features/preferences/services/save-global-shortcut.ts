import { runCommand } from "@/services/desktop/run-command"
import type { GlobalShortcut } from "@/types/bindings/preferences"

interface SaveGlobalShortcutArgs {
  shortcut: GlobalShortcut
  keys: string
}

export function saveGlobalShortcut({
  shortcut,
  keys,
}: SaveGlobalShortcutArgs): Promise<void> {
  return runCommand("save_global_shortcut", { shortcut, keys })
}
