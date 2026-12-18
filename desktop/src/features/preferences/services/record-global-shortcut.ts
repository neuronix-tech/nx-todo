import { listen } from "@tauri-apps/api/event"

import { runCommand } from "@/services/desktop/run-command"

const SHORTCUT_PRESSED_EVENT = "global-shortcut-pressed"

export function recordGlobalShortcut(
  onPressed: (keys: string) => void
): () => void {
  const subscription = listen<string>(SHORTCUT_PRESSED_EVENT, ({ payload }) =>
    onPressed(payload)
  )
  void runCommand("record_global_shortcut", { isRecording: true })
  return () => {
    void runCommand("record_global_shortcut", { isRecording: false })
    void subscription.then((unsubscribe) => unsubscribe())
  }
}
