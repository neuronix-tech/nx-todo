import { useProjectSourcesStore } from "@/features/projects/store/project-sources-store"
import { describeSource } from "@/features/projects/utils/describe-source"
import { sourceKey } from "@/features/projects/utils/source-key"
import type { Project } from "@/types/bindings/projects"

import { ListHint } from "@/components/feedback/list-hint"
import { Button } from "@/components/ui/button"
import { SourceMark } from "@/features/projects/components/badges/source-mark"
import { SourceStack } from "@/features/projects/components/badges/source-stack"
import { IconPlugConnected } from "@tabler/icons-react"

export function ProjectSourcesButton({ project }: { project: Project }) {
  const openSources = useProjectSourcesStore((state) => state.openSources)
  const { id, name, sources } = project

  return (
    <ListHint
      title={sources.length > 0 ? "Change project sources" : "Add a source"}
      items={sources.map((source) => ({
        id: sourceKey(source),
        icon: <SourceMark provider={source.provider} />,
        label: source.name,
        detail: describeSource(source),
      }))}
    >
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Sources of ${name}`}
        onClick={() => openSources(id)}
      >
        {sources.length > 0 ? (
          <SourceStack sources={sources} />
        ) : (
          <IconPlugConnected className="text-muted-foreground" />
        )}
      </Button>
    </ListHint>
  )
}
