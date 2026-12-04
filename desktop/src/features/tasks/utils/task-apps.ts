import type { Task } from "@/types/bindings/tasks"

export const NO_APP = "none"

export function taskApps({ resources }: Pick<Task, "resources">): string[] {
  if (resources.length === 0) return [NO_APP]
  return [...new Set(resources.map(({ provider }) => provider))]
}
