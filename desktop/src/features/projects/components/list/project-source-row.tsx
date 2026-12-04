import { describeSource } from "@/features/projects/utils/describe-source"
import type { ProjectSource } from "@/types/bindings/projects"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SourceMark } from "@/features/projects/components/badges/source-mark"
import { IconX } from "@tabler/icons-react"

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
  const label = `${name}, ${describeSource(source)}`
  const primaryLabel = isPrimary ? "Remove primary" : "Make primary"

  return (
    <li className="flex h-9 items-center gap-2.5 px-4 text-xs">
      <SourceMark provider={provider} />
      <TruncatedText text={name} className="min-w-0 font-medium" />
      <span className="shrink-0 text-muted-foreground">
        {describeSource(source)}
      </span>
      {isPrimary && <Badge variant="secondary">Primary</Badge>}
      <Hint
        label={
          isPrimary
            ? "Keep this source, but stop copying its name and icon"
            : "Use the name and icon of this source"
        }
      >
        <Button
          variant="outline"
          size="sm"
          className="ml-auto"
          aria-label={`${primaryLabel}: ${label}`}
          onClick={() => onPrimaryChange(!isPrimary)}
        >
          {primaryLabel}
        </Button>
      </Hint>
      <Hint label="Remove this source from the project">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove source: ${label}`}
          onClick={onRemove}
        >
          <IconX />
        </Button>
      </Hint>
    </li>
  )
}
