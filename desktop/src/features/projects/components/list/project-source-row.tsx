import { describeSource } from "@/features/projects/utils/describe-source"
import type { ProjectSource } from "@/types/bindings/projects"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Toggle } from "@/components/ui/toggle"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconCheck, IconX } from "@tabler/icons-react"

interface ProjectSourceRowProps {
  source: ProjectSource
  onPrimaryChange: (isPrimary: boolean) => void
  onRemove: () => void
}

export function ProjectSourceRow({
  source,
  onPrimaryChange,
  onRemove,
}: ProjectSourceRowProps) {
  const { name, provider, isPrimary } = source

  return (
    <li className="flex h-9 items-center gap-2.5 px-4 text-xs">
      <ResourceIcon provider={provider} />
      <TruncatedText text={name} className="min-w-0 font-medium" />
      <span className="mr-auto shrink-0 text-muted-foreground">
        {describeSource(source)}
      </span>
      <Hint
        label={
          isPrimary
            ? "Stop following its name and icon"
            : "Follow its name and icon"
        }
      >
        <Toggle
          size="sm"
          variant="outline"
          pressed={isPrimary}
          aria-label={`Primary: ${name}, ${describeSource(source)}`}
          onPressedChange={onPrimaryChange}
        >
          {isPrimary && <IconCheck />}
          {isPrimary ? "Primary" : "Make primary"}
        </Toggle>
      </Hint>
      <Hint label="Remove source">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${name}, ${describeSource(source)}`}
          onClick={onRemove}
        >
          <IconX />
        </Button>
      </Hint>
    </li>
  )
}
