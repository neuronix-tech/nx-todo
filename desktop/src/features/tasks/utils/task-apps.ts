import { openableResources } from "@/features/resources/utils/app-resources"
import type { Task } from "@/types/bindings/tasks"

export const NO_APP = "none"

export function taskApps({ resources }: Pick<Task, "resources">): string[] {
  const apps = openableResources(resources)
  if (apps.length === 0) return [NO_APP]
  return [...new Set(apps.map(({ provider }) => provider))]
}
