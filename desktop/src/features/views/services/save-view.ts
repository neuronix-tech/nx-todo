import type { ViewConfig } from "@/types/bindings/views"
import { runCommand } from "@/services/desktop/run-command"

export function saveView(
  id: string | null,
  name: string,
  config: ViewConfig
): Promise<string> {
  return runCommand("save_view", { id, name, config })
}
