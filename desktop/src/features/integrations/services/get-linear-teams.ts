import type { LinearTeam } from "@/types/bindings/integrations"
import { runCommand } from "@/services/desktop/run-command"

export function getLinearTeams(): Promise<LinearTeam[]> {
  return runCommand("list_linear_teams")
}
