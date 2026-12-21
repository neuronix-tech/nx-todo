import type { MouseEvent } from "react"

import {
  ENDED_ICON,
  ENDED_OUTLINE,
} from "@/features/resources/constants/ended-item"
import { resourceProvider } from "@/features/resources/constants/providers"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { resourceState } from "@/features/resources/utils/resource-state"
import { cn } from "@/lib/utils"
import type { Resource } from "@/types/bindings/resources"

import { Hint } from "@/components/feedback/hint"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { ResourceStateMark } from "@/features/resources/components/badges/resource-state-mark"

const PROVIDERS_WITH_MARK = ["orca", "github"]
const CHIP =
  "flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md border px-1.5 text-[0.6875rem] text-muted-foreground"

interface ResourceChipProps {
  resource: Resource
  taskTitle: string
}

export function ResourceChip({ resource, taskTitle }: ResourceChipProps) {
  const { mutate: open } = useOpenResource()
  const state = resourceState(resource)
  const hasEnded = resource.endedAt !== null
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

  const content = (
    <>
      <ResourceIcon
        provider={resource.provider}
        glyph={state?.glyph}
        className={cn(hasEnded && ENDED_ICON)}
      />
      <span className="truncate">{label}</span>
      {state && PROVIDERS_WITH_MARK.includes(resource.provider) && (
        <ResourceStateMark tone={state.tone} mark={state.mark} size="sm" />
      )}
    </>
  )

  if (hasEnded) {
    return (
      <Hint label={details}>
        <span className={cn(CHIP, ENDED_OUTLINE)}>{content}</span>
      </Hint>
    )
  }

  return (
    <Hint label={`Open ${details}`}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Open ${details}`}
        onClick={handleClick}
        onPointerDown={(event) => event.stopPropagation()}
        className={cn(CHIP, "bg-background transition-colors hover:bg-accent")}
      >
        {content}
      </button>
    </Hint>
  )
}
