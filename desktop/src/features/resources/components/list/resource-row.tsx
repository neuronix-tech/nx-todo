import { useMoveSourceStore } from "@/features/duplicates/store/move-source-store"
import {
  ENDED_ICON,
  ENDED_OUTLINE,
} from "@/features/resources/constants/ended-item"
import { resourceProvider } from "@/features/resources/constants/providers"
import { useOpenResource } from "@/features/resources/queries/use-open-resource"
import { useDetachResource } from "@/features/resources/hooks/use-detach-resource"
import { revealResource } from "@/features/resources/services/reveal-resource"
import { useRenameResourceStore } from "@/features/resources/store/rename-resource-store"
import { resourceState } from "@/features/resources/utils/resource-state"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { cn } from "@/lib/utils"
import type { Resource } from "@/types/bindings/resources"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { ResourceStateMark } from "@/features/resources/components/badges/resource-state-mark"
import { ItemPanel } from "@/features/integrations/components/items/item-panel"
import {
  IconArrowRight,
  IconDots,
  IconFolderOpen,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react"

const LOCAL_PROVIDERS = ["orca", "folder", "file"]

export function ResourceRow({ resource }: { resource: Resource }) {
  const { mutate: open } = useOpenResource()
  const openMove = useMoveSourceStore((state) => state.openMove)
  const askToDetach = useDetachResource()
  const { mutate: reveal } = useDesktopMutation(revealResource)
  const openRename = useRenameResourceStore((state) => state.openRename)
  const state = resourceState(resource)
  const hasEnded = resource.endedAt !== null
  const detail =
    resource.metadata.repository ?? resourceProvider(resource.provider).label

  return (
    <li className={cn("rounded-md border bg-card", hasEnded && ENDED_OUTLINE)}>
      <div className="flex h-9 items-center gap-1 rounded-md pr-1 transition-colors hover:bg-accent/50">
        <button
          type="button"
          disabled={hasEnded}
          onClick={() => open(resource.id)}
          className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-md px-2.5 text-left text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <ResourceIcon
            provider={resource.provider}
            glyph={state?.glyph}
            className={cn(hasEnded && ENDED_ICON)}
          />
          <TruncatedText
            text={resource.title}
            className={cn("font-medium", hasEnded && "text-muted-foreground")}
          />
          {detail !== resource.title && (
            <span className="shrink-0 text-muted-foreground">{detail}</span>
          )}
          {state && (
            <span className="ml-auto flex shrink-0 items-center gap-1.5 text-muted-foreground">
              <ResourceStateMark
                tone={state.tone}
                mark={state.mark}
                size="md"
              />
              {state.label}
            </span>
          )}
        </button>
        <DropdownMenu>
          <Hint label="Link options">
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Link options"
                />
              }
            >
              <IconDots />
            </DropdownMenuTrigger>
          </Hint>
          <DropdownMenuContent align="end" className="w-48">
            {!hasEnded && LOCAL_PROVIDERS.includes(resource.provider) && (
              <DropdownMenuItem onClick={() => reveal(resource.id)}>
                <IconFolderOpen />
                Show in Finder
              </DropdownMenuItem>
            )}
            {!resource.externalId && (
              <DropdownMenuItem onClick={() => openRename(resource)}>
                <IconPencil />
                Rename
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => openMove(resource)}>
              <IconArrowRight />
              Move to another task
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => askToDetach(resource)}
            >
              <IconTrash />
              Remove from task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {resource.externalId && !hasEnded && <ItemPanel resource={resource} />}
    </li>
  )
}
