import type { Provider, Removal } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function previewRemoval(
  provider: Provider,
  group: string | null
): Promise<Removal> {
  return runCommand("preview_removal", { provider, group })
}
