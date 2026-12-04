import { sourceKey } from "@/features/projects/utils/source-key"
import type { ProjectSource } from "@/types/bindings/projects"

import { SourceMark } from "@/features/projects/components/badges/source-mark"

const MAX_VISIBLE = 3

export function SourceStack({ sources }: { sources: ProjectSource[] }) {
  const visible = sources.slice(0, MAX_VISIBLE)
  const hidden = sources.length - visible.length

  return (
    <span className="flex items-center gap-1.5">
      <span className="flex items-center -space-x-1">
        {visible.map((source, index) => (
          <span
            key={sourceKey(source)}
            style={{ zIndex: visible.length - index }}
            className="relative flex rounded-[5px] ring-1 ring-background"
          >
            <SourceMark provider={source.provider} />
          </span>
        ))}
      </span>
      {sources.length > 1 && (
        <span className="text-xs font-normal text-muted-foreground tabular-nums">
          {hidden > 0 ? `+${hidden}` : sources.length}
        </span>
      )}
    </span>
  )
}
