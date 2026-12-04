import { useProjectSourcesStore } from "@/features/projects/store/project-sources-store"
import { describeSource } from "@/features/projects/utils/describe-source"
import type { Project } from "@/types/bindings/projects"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconPlugConnected } from "@tabler/icons-react"

export function ProjectSourcesButton({ project }: { project: Project }) {
  const openSources = useProjectSourcesStore((state) => state.openSources)
  const providers = [
    ...new Set(project.sources.map(({ provider }) => provider)),
  ]
  const summary = project.sources
    .map((source) => `${source.name} (${describeSource(source)})`)
    .join(", ")

  return (
    <Hint label={summary || "Add a source"}>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Sources of ${project.name}`}
        onClick={() => openSources(project.id)}
      >
        {providers.map((provider) => (
          <ResourceIcon key={provider} provider={provider} />
        ))}
        {providers.length === 0 && (
          <IconPlugConnected className="text-muted-foreground" />
        )}
      </Button>
    </Hint>
  )
}
