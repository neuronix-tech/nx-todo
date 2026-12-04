import type { ProjectIcon } from "@/types/bindings/projects"
import { runCommand } from "@/services/desktop/run-command"

export function setProjectIcon(id: string, icon: ProjectIcon): Promise<void> {
  return runCommand("set_project_icon", { id, icon })
}
