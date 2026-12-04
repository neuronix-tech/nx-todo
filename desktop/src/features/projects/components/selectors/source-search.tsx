import { useAvailableSources } from "@/features/projects/queries/use-available-sources"
import { useProjects } from "@/features/projects/queries/use-projects"
import { describeSource } from "@/features/projects/utils/describe-source"
import { findSourceOwner } from "@/features/projects/utils/find-source-owner"
import { isSameProject } from "@/features/projects/utils/is-same-project"
import { sourceKey } from "@/features/projects/utils/source-key"
import type { Project, ProjectSource } from "@/types/bindings/projects"

import { OptionList, type PickerOption } from "@/components/forms/option-list"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

const SUGGESTED = "Suggested"
const AVAILABLE = "Available"
const IN_OTHER_PROJECTS = "In other projects"
const GROUPS = [SUGGESTED, AVAILABLE, IN_OTHER_PROJECTS]

interface SourceSearchProps {
  project: Project
  onChoose: (source: ProjectSource) => void
}

export function SourceSearch({ project, onChoose }: SourceSearchProps) {
  const { data: projects = [] } = useProjects()
  const { sources, isLoading, isConnected, error } = useAvailableSources()

  if (!isLoading && !isConnected) {
    return (
      <p className="px-4 py-3 text-xs text-muted-foreground">
        Connect an app in Integrations to add its projects as sources.
      </p>
    )
  }

  function groupOf(source: ProjectSource): string {
    if (findSourceOwner(projects, source)) return IN_OTHER_PROJECTS
    return isSameProject(project, source) ? SUGGESTED : AVAILABLE
  }

  const available = isLoading ? [] : sources
  const options = GROUPS.flatMap((group) =>
    available
      .filter((source) => groupOf(source) === group)
      .flatMap((source): PickerOption[] => {
        const owner = findSourceOwner(projects, source)
        if (owner?.id === project.id) return []
        const app = describeSource(source)
        return [
          {
            value: sourceKey(source),
            label: source.name,
            detail: owner ? `${app} · in ${owner.name}` : app,
            group,
            icon: <ResourceIcon provider={source.provider} />,
          },
        ]
      })
  )

  function handleSelect(value: string) {
    const source = sources.find((one) => sourceKey(one) === value)
    if (source) onChoose(source)
  }

  return (
    <>
      <OptionList
        placeholder="Search a source to add..."
        options={options}
        selected={[]}
        emptyLabel={
          isLoading ? "Reading the projects of your apps..." : undefined
        }
        onSelect={handleSelect}
      />
      {error && (
        <p className="px-4 py-3 text-xs text-muted-foreground">
          {error.message}
        </p>
      )}
    </>
  )
}
