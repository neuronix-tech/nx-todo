import type { ReactNode } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import type { Task } from "@/types/bindings/tasks"

import { ProjectIcon } from "@/features/projects/components/badges/project-icon"

interface TaskProjectIconProps {
  task: Task
  className?: string
  fallback?: ReactNode
}

export function TaskProjectIcon({
  task,
  className,
  fallback = null,
}: TaskProjectIconProps) {
  const { data: projects = [] } = useProjects()
  const project = projects.find(({ id }) => id === task.projectId)

  if (!project) return fallback
  return <ProjectIcon icon={project.icon} className={className} />
}
