import { sourceKey } from "@/features/projects/utils/source-key"
import type { Project, ProjectSource } from "@/types/bindings/projects"

export function findSourceOwner(
  projects: Project[],
  source: ProjectSource
): Project | undefined {
  return projects.find(({ sources }) =>
    sources.some((other) => sourceKey(other) === sourceKey(source))
  )
}
