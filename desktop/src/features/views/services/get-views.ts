import type { SavedView } from "@/types/bindings/views"
import { runCommand } from "@/services/desktop/run-command"

export function getViews(): Promise<SavedView[]> {
  return runCommand("list_views")
}
