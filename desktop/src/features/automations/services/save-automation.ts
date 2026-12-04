import type { AutomationInput } from "@/types/bindings/automations"
import { runCommand } from "@/services/desktop/run-command"

export function saveAutomation(
  id: string | null,
  input: AutomationInput
): Promise<void> {
  return runCommand("save_automation", { id, input })
}
