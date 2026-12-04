import type { MouseEvent } from "react"

import { resourceProvider } from "@/features/resources/constants/providers"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { resourceState } from "@/features/resources/utils/resource-state"
import { cn } from "@/lib/utils"
import type { Resource } from "@/types/bindings/resources"

import { ToneDot } from "@/components/data-display/tone-dot"
import { Hint } from "@/components/feedback/hint"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface ResourceChipProps {
  resource: Resource
  taskTitle: string
}

export function ResourceChip({ resource, taskTitle }: ResourceChipProps) {
  const { mutate: open } = useOpenResource()
  const state = resourceState(resource)
  const provider = resourceProvider(resource.provider).label
  const label =
    resource.title === taskTitle
      ? (state?.label ?? (resource.provider === "orca" ? "Worktree" : provider))
      : resource.title
  const details = [provider, resource.title, state?.label]
    .filter((detail, index, all) => detail && all.indexOf(detail) === index)
    .join(" · ")

  function handleClick(event: MouseEvent) {
    event.stopPropagation()
    open(resource.id)
  }

  return (
    <Hint label={`Open ${details}`}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Open ${details}`}
        onClick={handleClick}
        onPointerDown={(event) => event.stopPropagation()}
        className="flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border bg-background px-1.5 text-[0.6875rem] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <ResourceIcon provider={resource.provider} />
        <span className="truncate">{label}</span>
        {resource.provider === "orca" && state && (
          <ToneDot
            color={state.tone}
            className={cn("size-1.5", state.isLive && "animate-pulse")}
          />
        )}
      </button>
    </Hint>
  )
}
