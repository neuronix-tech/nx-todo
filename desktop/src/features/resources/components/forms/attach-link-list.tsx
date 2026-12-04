import { useState } from "react"

import { useAvailableItems } from "@/features/integrations/queries/use-available-items"
import { attachItem } from "@/features/integrations/services/attach-item"
import { attachLink } from "@/features/resources/services/attach-link"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { looksLikeLink } from "@/lib/links/looks-like-link"
import { matchScore } from "@/lib/search/match-score"
import type { AvailableItem } from "@/types/bindings/integrations"
import type { Task } from "@/types/bindings/tasks"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Spinner } from "@/components/ui/spinner"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconLink } from "@tabler/icons-react"

interface AttachLinkListProps {
  task: Task
  onAttached: () => void
}

export function AttachLinkList({ task, onAttached }: AttachLinkListProps) {
  const [search, setSearch] = useState("")
  const { items, isLoading } = useAvailableItems(true)
  const attached = new Set(
    task.resources.map(
      (resource) => `${resource.provider} ${resource.externalId}`
    )
  )
  const { mutate: attachText, isPending: isAttachingText } = useDesktopMutation(
    () => attachLink(task.id, search),
    { onSuccess: onAttached }
  )
  const { mutate: attach, isPending: isAttachingItem } = useDesktopMutation(
    (item: AvailableItem) =>
      attachItem(task.id, item.provider, item.externalId),
    { onSuccess: onAttached }
  )

  return (
    <Command loop filter={matchScore}>
      <CommandInput
        autoFocus
        value={search}
        onValueChange={setSearch}
        disabled={isAttachingText || isAttachingItem}
        placeholder="Paste a link, a path or a phone number, or search your work..."
      />
      <CommandList className="max-h-96">
        {looksLikeLink(search) && (
          <CommandGroup forceMount>
            <CommandItem
              forceMount
              value="attach what was typed"
              onSelect={() => attachText()}
            >
              <IconLink />
              <span className="truncate">Attach “{search.trim()}”</span>
            </CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading="Your work">
          {items
            .filter(
              (item) => !attached.has(`${item.provider} ${item.externalId}`)
            )
            .map((item) => (
              <CommandItem
                key={`${item.provider} ${item.externalId}`}
                value={`${item.title} ${item.detail} ${item.externalId}`}
                onSelect={() => attach(item)}
              >
                <ResourceIcon provider={item.provider} />
                <span className="truncate">{item.title}</span>
                {item.detail !== item.title && (
                  <span className="shrink-0 text-muted-foreground">
                    {item.detail}
                  </span>
                )}
              </CommandItem>
            ))}
        </CommandGroup>
        {!isLoading && !looksLikeLink(search) && (
          <CommandEmpty>
            No results. Paste the full link to attach it.
          </CommandEmpty>
        )}
        {isLoading && (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        )}
      </CommandList>
    </Command>
  )
}
