import type { Preferences } from "@/types/bindings/preferences"
import { runCommand } from "@/services/desktop/run-command"

export function getPreferences(): Promise<Preferences> {
  return runCommand("get_preferences")
}
