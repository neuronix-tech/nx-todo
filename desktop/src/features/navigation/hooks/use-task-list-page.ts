import { useMemo } from "react"
import { useLocation } from "react-router"

import { taskListPath } from "@/features/navigation/utils/page-paths"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { DAILY_PRIORITIES } from "@/features/daily-priorities/constants/daily-priorities"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { MERGED_WORK } from "@/features/tasks/constants/merged-work"
import { appLabel } from "@/features/tasks/utils/app-label"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { buildFilters } from "@/features/views/utils/build-filters"
import { useViews } from "@/features/views/queries/use-views"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { ViewFilters } from "@/types/bindings/views"

interface Entry {
  name: string
  scope?: Partial<ViewFilters>
  filters?: ViewFilters
}

const PARENTS: Record<string, { label: string; href: string }> = {
  projects: { label: "Projects", href: "/projects" },
  views: { label: "Views", href: "/views" },
}

export function useTaskListPage() {
  const path = taskListPath(useLocation().pathname)
  const { data: statuses } = useStatuses()
  const { data: tags } = useTags()
  const { data: projects } = useProjects()
  const { data: views } = useViews()
  const [, section = "", id = ""] = path.split("/")
  const view = views?.find((current) => current.id === id) ?? null

  const entry = useMemo((): Entry | null | undefined => {
    function find<Item>(
      items: Item[] | undefined,
      isMatch: (item: Item) => boolean,
      build: (item: Item) => Entry
    ) {
      const item = items?.find(isMatch)
      return item ? build(item) : items && null
    }

    switch (section) {
      case "status":
        return find(
          statuses,
          (status) => status.id === id,
          ({ name }) => ({ name, scope: { statusIds: [id] } })
        )
      case "priority":
        return find(
          PRIORITIES,
          ({ value }) => value === id,
          ({ label, value }) => ({
            name: label,
            scope: { priorities: [value] },
          })
        )
      case "due":
        return find(
          DUE_FILTERS,
          ({ value }) => value === id,
          ({ label, value }) => ({ name: label, scope: { due: [value] } })
        )
      case "tags":
        return find(
          tags,
          (tag) => tag.id === id,
          ({ name }) => ({ name, scope: { tagIds: [id] } })
        )
      case "apps":
        return { name: appLabel(id), scope: { apps: [id] } }
      case "work":
        return { name: MERGED_WORK, scope: { work: ["finished"] } }
      case "daily":
        return path === DAILY_PRIORITIES.path
          ? { name: DAILY_PRIORITIES.title }
          : null
      case "show":
        return {
          name: "Filtered tasks",
          filters: buildFilters([...new URLSearchParams(id)]),
        }
      case "projects":
        return find(
          projects,
          (project) => project.id === id,
          ({ name }) => ({ name, scope: { projectIds: [id] } })
        )
      case "views":
        return find(
          views,
          (current) => current.id === id,
          ({ name }) => ({ name })
        )
      default:
        return { name: "Tasks" }
    }
  }, [path, section, id, statuses, tags, projects, views])

  const parent = PARENTS[section]
  return {
    path,
    view,
    title: entry?.name ?? "",
    scope: entry?.scope,
    filters: entry?.filters,
    parents: parent ? [parent] : [],
    isDailyPriorities: path === DAILY_PRIORITIES.path,
    isMissing: entry === null,
  }
}
