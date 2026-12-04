import { useState } from "react"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useItemSearch } from "@/features/integrations/queries/use-item-search"
import { attachItem } from "@/features/integrations/services/attach-item"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Provider } from "@/types/bindings/integrations"
import type { Task } from "@/types/bindings/tasks"

import { Command, CommandItem, CommandList } from "@/components/ui/command"
import { Spinner } from "@/components/ui/spinner"
import { AttachInput } from "@/features/integrations/components/attach/attach-input"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface ItemSearchProps {
  task: Task
  provider: Provider
  onBack: () => void
  onDone: () => void
}

export function ItemSearch({
  task,
  provider,
  onBack,
  onDone,
}: ItemSearchProps) {
  const [search, setSearch] = useState("")
  const { items, isSearching, error } = useItemSearch(provider, search)
  const { mutate: attach, isPending } = useDesktopMutation(
    (externalId: string) => attachItem(task.id, provider, externalId),
    { onSuccess: onDone }
  )
  const attached = new Set(
    task.resources
      .filter((resource) => resource.provider === provider)
      .map((resource) => resource.externalId)
  )
  const available = items.filter((item) => !attached.has(item.externalId))
  const { label, itemsLabel } = INTEGRATION_DETAILS[provider]

  return (
    <Command loop shouldFilter={false}>
      <AttachInput
        provider={provider}
        placeholder={`Search ${itemsLabel} in ${label}...`}
        value={search}
        isDisabled={isPending}
        onChange={setSearch}
        onBack={onBack}
      />
      <CommandList className="max-h-96 p-1">
        {available.map((item) => (
          <CommandItem
            key={item.externalId}
            value={item.externalId}
            onSelect={() => attach(item.externalId)}
          >
            <ResourceIcon provider={provider} />
            <span className="truncate">{item.title}</span>
            {item.detail !== item.title && (
              <span className="shrink-0 text-muted-foreground">
                {item.detail}
              </span>
            )}
          </CommandItem>
        ))}
        {isSearching && (
          <div className="flex justify-center py-3">
            <Spinner />
          </div>
        )}
        {!isSearching && available.length === 0 && (
          <p className="py-6 text-center text-xs text-muted-foreground">
            {error?.message ?? `No ${itemsLabel} found in ${label}.`}
          </p>
        )}
      </CommandList>
    </Command>
  )
}
