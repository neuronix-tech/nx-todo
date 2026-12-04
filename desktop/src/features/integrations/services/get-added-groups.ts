import type { AddedGroup, Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getAddedGroups(provider: Provider): Promise<AddedGroup[]> {
  return runCommand("list_added_groups", { provider })
}
