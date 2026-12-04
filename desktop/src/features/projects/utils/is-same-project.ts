import type { Project, ProjectSource } from "@/types/bindings/projects"

export function isSameProject(
  project: Project,
  { name, repository }: ProjectSource
): boolean {
  const names = [project, ...project.sources].map((one) =>
    one.name.toLowerCase()
  )
  const hasRepository =
    repository !== null &&
    project.sources.some((source) => source.repository === repository)
  return hasRepository || names.includes(name.toLowerCase())
}
