import type { Provider, SourceIcon } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getSourceIcons(provider: Provider): Promise<SourceIcon[]> {
  return runCommand("list_source_icons", { provider })
}
