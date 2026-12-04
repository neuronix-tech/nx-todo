import { APP_PAGES } from "@/config/navigation/app-pages"
import { useOpenTasks } from "@/features/navigation/hooks/use-open-tasks"
import { useProjects } from "@/features/projects/queries/use-projects"
import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { dueLevel, type DueLevel } from "@/features/tasks/utils/due-level"
import { useViews } from "@/features/views/queries/use-views"
import { useToday } from "@/hooks/dates/use-today"

import { SidebarGroup, SidebarMenu } from "@/components/ui/sidebar"
import { CountBadge } from "@/features/navigation/components/sidebar/count-badge"
import { PageGroup } from "@/features/navigation/components/sidebar/page-group"
import { PageItem } from "@/features/navigation/components/sidebar/page-item"

const URGENT_LEVELS: DueLevel[] = ["late", "today", "soon"]
const FOOTER_PATH = "/settings"

export function SidebarPages() {
  const tasks = useOpenTasks()
  const { data: projects = [] } = useProjects()
  const { data: views = [] } = useViews()
  const today = useToday()
  const levels = tasks.flatMap((task) =>
    task.dueDate ? dueLevel(task.dueDate, today) : []
  )

  return (
    <SidebarGroup>
      <SidebarMenu>
        {APP_PAGES.filter((page) => page.path !== FOOTER_PATH).map((page) => {
          if (page.path === "/projects") {
            return (
              <PageGroup
                key={page.path}
                page={page}
                title="Projects"
                pages={projects.map((project) => ({
                  path: `/projects/${project.id}`,
                  name: project.name,
                  badge: (
                    <CountBadge
                      count={
                        tasks.filter((task) => task.projectId === project.id)
                          .length
                      }
                    />
                  ),
                }))}
              />
            )
          }
          if (page.path === "/views") {
            return (
              <PageGroup
                key={page.path}
                page={page}
                title="Views"
                pages={views.map((view) => ({
                  path: `/views/${view.id}`,
                  name: view.name,
                }))}
              />
            )
          }
          return (
            <PageItem
              key={page.path}
              page={page}
              badge={
                <>
                  {page.path === "/" && <CountBadge count={tasks.length} />}
                  {page.path === "/due" &&
                    URGENT_LEVELS.map((level) => (
                      <CountBadge
                        key={level}
                        tone={DUE_LEVELS[level].tone}
                        count={
                          levels.filter((current) => current === level).length
                        }
                      />
                    ))}
                </>
              }
            />
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
