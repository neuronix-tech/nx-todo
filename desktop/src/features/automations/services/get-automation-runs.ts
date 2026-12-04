import type { AutomationRun } from "@/types/bindings/automations"
import { runCommand } from "@/services/desktop/run-command"

export function getAutomationRuns(): Promise<AutomationRun[]> {
  return runCommand("list_automation_runs")
}
