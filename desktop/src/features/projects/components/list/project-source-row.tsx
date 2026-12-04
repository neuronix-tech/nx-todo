import { describeSource } from "@/features/projects/utils/describe-source"
import type { ProjectSource } from "@/types/bindings/projects"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { SourceMark } from "@/features/projects/components/badges/source-mark"
import { IconX } from "@tabler/icons-react"

interface ProjectSourceRowProps {
  source: ProjectSource
  onRemove: () => void
}

export function ProjectSourceRow({ source, onRemove }: ProjectSourceRowProps) {
  const { name, provider } = source

  return (
    <li className="flex h-9 items-center gap-2.5 px-4 text-xs">
      <SourceMark provider={provider} />
      <TruncatedText text={name} className="min-w-0 font-medium" />
      <span className="shrink-0 text-muted-foreground">
        {describeSource(source)}
      </span>
      <Hint label="Remove this source from the project">
        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto"
          aria-label={`Remove source: ${name}, ${describeSource(source)}`}
          onClick={onRemove}
        >
          <IconX />
        </Button>
      </Hint>
    </li>
  )
}
