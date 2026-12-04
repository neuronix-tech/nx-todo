import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function countUnchanged(provider: Provider): Promise<number> {
  return runCommand("count_unchanged", { provider })
}
