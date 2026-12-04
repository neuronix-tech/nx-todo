import { useFilterCounts } from "@/features/navigation/hooks/use-filter-counts"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useTags } from "@/features/tags/queries/use-tags"
import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import { PRIORITIES } from "@/features/tasks/constants/priorities"
import { DUE_FILTERS } from "@/features/views/constants/due-filters"
import { SOURCES } from "@/features/views/constants/sources"
import { useActiveFilters } from "@/features/views/hooks/use-active-filters"
import { useViewStore } from "@/features/views/store/view-store"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { toneClasses } from "@/lib/colors/tones"

import { ToneDot } from "@/components/data-display/tone-dot"
import { DueLevelIcon } from "@/features/tasks/components/badges/due-level-icon"
import { SidebarFilter } from "@/features/navigation/components/sidebar/sidebar-filter"
import { SidebarSection } from "@/features/navigation/components/sidebar/sidebar-section"
import { ViewsSection } from "@/features/navigation/components/sidebar/views-section"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import {
  IconFolder,
  IconHash,
  IconInbox,
  IconPencil,
} from "@tabler/icons-react"

export function FilterSections() {
  const { filters, viewId, toggleFilter, clearFilters } = useViewStore()
  const hasFilters = useActiveFilters().length > 0
  const { data: statuses = [] } = useStatuses()
  const { data: tags = [] } = useTags()
  const { data: projects = [] } = useProjects()
  const counts = useFilterCounts()
  const shownTags = tags.filter(
    (tag) => counts.tags.has(tag.id) || filters.tagIds.includes(tag.id)
  )
  const shownSources = SOURCES.filter(
    (source) =>
      counts.sources.has(source.value) || filters.sources.includes(source.value)
  )
  const shownProjects = projects.filter(
    (project) =>
      counts.projects.has(project.id) || filters.projectIds.includes(project.id)
  )

  return (
    <>
      <SidebarSection title="Views">
        <SidebarFilter
          icon={<IconInbox />}
          label="All tasks"
          count={counts.total}
          isActive={!hasFilters && viewId === null}
          onSelect={clearFilters}
        />
        {statuses.map((status) => (
          <SidebarFilter
            key={status.id}
            icon={<ToneDot color={status.color} />}
            label={status.name}
            count={counts.statuses.get(status.id) ?? 0}
            isActive={filters.statusIds.includes(status.id)}
            onSelect={() => toggleFilter("statusIds", status.id)}
          />
        ))}
      </SidebarSection>
      <SidebarSection title="Due">
        {DUE_FILTERS.map((due) => (
          <SidebarFilter
            key={due.value}
            icon={<DueLevelIcon level={due.level} />}
            label={due.label}
            count={counts.due.get(due.value) ?? 0}
            tone={DUE_LEVELS[due.level].tone}
            isActive={filters.due.includes(due.value)}
            onSelect={() => toggleFilter("due", due.value)}
          />
        ))}
      </SidebarSection>
      <ViewsSection />
      <SidebarSection title="Priority">
        {PRIORITIES.filter((priority) => priority.value !== "none").map(
          (priority) => (
            <SidebarFilter
              key={priority.value}
              icon={<ToneDot color={priority.tone} />}
              label={priority.label}
              count={counts.priorities.get(priority.value) ?? 0}
              isActive={filters.priorities.includes(priority.value)}
              onSelect={() => toggleFilter("priorities", priority.value)}
            />
          )
        )}
      </SidebarSection>
      {shownTags.length > 0 && (
        <SidebarSection title="Tags">
          {shownTags.map((tag) => (
            <SidebarFilter
              key={tag.id}
              icon={<IconHash className={toneClasses(tag.color).text} />}
              label={tag.name}
              count={counts.tags.get(tag.id) ?? 0}
              isActive={filters.tagIds.includes(tag.id)}
              onSelect={() => toggleFilter("tagIds", tag.id)}
            />
          ))}
        </SidebarSection>
      )}
      {shownSources.length > 0 && (
        <SidebarSection title="Sources">
          {shownSources.map((source) => (
            <SidebarFilter
              key={source.value}
              icon={
                source.value === "manual" ? (
                  <IconPencil className="text-muted-foreground" />
                ) : (
                  <ResourceIcon provider={source.value} />
                )
              }
              label={source.label}
              count={counts.sources.get(source.value) ?? 0}
              isActive={filters.sources.includes(source.value)}
              onSelect={() => toggleFilter("sources", source.value)}
            />
          ))}
        </SidebarSection>
      )}
      {shownProjects.length > 0 && (
        <SidebarSection title="Projects">
          {shownProjects.map((project) => (
            <SidebarFilter
              key={project.id}
              icon={<IconFolder className="text-muted-foreground" />}
              label={project.name}
              count={counts.projects.get(project.id) ?? 0}
              isActive={filters.projectIds.includes(project.id)}
              onSelect={() => toggleFilter("projectIds", project.id)}
            />
          ))}
        </SidebarSection>
      )}
    </>
  )
}
