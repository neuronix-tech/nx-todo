import type { Provider } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function attachItem(
  taskId: string,
  provider: Provider,
  externalId: string
): Promise<void> {
  return runCommand("attach_item", { taskId, provider, externalId })
}
