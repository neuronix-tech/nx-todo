import { usePageCounts } from "@/features/navigation/hooks/use-page-counts"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { SOURCES } from "@/features/views/constants/sources"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { toneClasses } from "@/lib/colors/tones"

import { ToneDot } from "@/components/data-display/tone-dot"
import { SidebarPage } from "@/features/navigation/components/sidebar/sidebar-page"
import { SidebarSection } from "@/features/navigation/components/sidebar/sidebar-section"
import { ViewsSection } from "@/features/navigation/components/sidebar/views-section"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import {
  IconFolder,
  IconHash,
  IconInbox,
  IconPencil,
} from "@tabler/icons-react"

export function PageSections() {
  const { data: statuses = [] } = useStatuses()
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const counts = usePageCounts()
  const sources = SOURCES.filter(({ value }) => counts.has(`/sources/${value}`))

  function countOf(href: string) {
    return counts.get(href) ?? 0
  }

  return (
    <>
      <SidebarSection title="Views">
        <SidebarPage
          href="/"
          icon={<IconInbox />}
          label="All tasks"
          count={countOf("/")}
        />
        {statuses.map((status) => (
          <SidebarPage
            key={status.id}
            href={`/status/${status.id}`}
            icon={<ToneDot color={status.color} />}
            label={status.name}
            count={countOf(`/status/${status.id}`)}
          />
        ))}
      </SidebarSection>
      <SidebarSection title="Due">
        {DUE_FILTERS.map((due) => (
          <SidebarPage
            key={due.value}
            href={`/due/${due.value}`}
            icon={<DueLevelIcon level={due.level} />}
            label={due.label}
            count={countOf(`/due/${due.value}`)}
            tone={DUE_LEVELS[due.level].tone}
          />
        ))}
      </SidebarSection>
      <ViewsSection />
      <SidebarSection title="Priority">
        {PRIORITIES.filter(({ value }) => value !== "none").map((priority) => (
          <SidebarPage
            key={priority.value}
            href={`/priority/${priority.value}`}
            icon={<ToneDot color={priority.tone} />}
            label={priority.label}
            count={countOf(`/priority/${priority.value}`)}
          />
        ))}
      </SidebarSection>
      {tags.length > 0 && (
        <SidebarSection title="Tags">
          {tags.map((tag) => (
            <SidebarPage
              key={tag.id}
              href={`/tags/${tag.id}`}
              icon={<IconHash className={toneClasses(tag.color).text} />}
              label={tag.name}
              count={countOf(`/tags/${tag.id}`)}
            />
          ))}
        </SidebarSection>
      )}
      {sources.length > 0 && (
        <SidebarSection title="Sources">
          {sources.map((source) => (
            <SidebarPage
              key={source.value}
              href={`/sources/${source.value}`}
              icon={
                source.value === "manual" ? (
                  <IconPencil className="text-muted-foreground" />
                ) : (
                  <ResourceIcon provider={source.value} />
                )
              }
              label={source.label}
              count={countOf(`/sources/${source.value}`)}
            />
          ))}
        </SidebarSection>
      )}
      {projects.length > 0 && (
        <SidebarSection title="Projects">
          {projects.map((project) => (
            <SidebarPage
              key={project.id}
              href={`/projects/${project.id}`}
              icon={<IconFolder className="text-muted-foreground" />}
              label={project.name}
              count={countOf(`/projects/${project.id}`)}
            />
          ))}
        </SidebarSection>
      )}
    </>
  )
}
