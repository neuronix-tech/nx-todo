import { useLocation } from "react-router"

import { taskListPath } from "@/features/navigation/utils/page-paths"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useViews } from "@/features/views/queries/use-views"

export function useTaskListPage() {
  const path = taskListPath(useLocation().pathname)
  const { data: projects } = useProjects()
  const { data: views } = useViews()
  const [, section, id] = path.split("/")
  const project = projects?.find((current) => current.id === id) ?? null
  const view = views?.find((current) => current.id === id) ?? null

  if (section === "projects") {
    return {
      path,
      project,
      view: null,
      title: project?.name ?? "",
      parents: [{ label: "Projects", href: "/projects" }],
      isMissing: projects !== undefined && project === null,
    }
  }
  if (section === "views") {
    return {
      path,
      project: null,
      view,
      title: view?.name ?? "",
      parents: [{ label: "Views", href: "/views" }],
      isMissing: views !== undefined && view === null,
    }
  }
  return {
    path,
    project: null,
    view: null,
    title: section === "due" ? "Due" : "Tasks",
    parents: [],
    isMissing: false,
  }
}
