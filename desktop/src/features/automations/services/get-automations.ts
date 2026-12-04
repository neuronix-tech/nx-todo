import type { Automation } from "@/types/bindings/automations"
import { runCommand } from "@/services/desktop/run-command"

export function getAutomations(): Promise<Automation[]> {
  return runCommand("list_automations")
}
