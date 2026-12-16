import { useState } from "react"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useCreationChoices } from "@/features/integrations/hooks/use-creation-choices"
import { useItemSearch } from "@/features/integrations/queries/use-item-search"
import type {
  AppChoice,
  AttachedApp,
} from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
import { matchScore } from "@/lib/search/match-score"
import type { Provider } from "@/types/bindings/integrations"

import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Spinner } from "@/components/ui/spinner"
import { AttachInput } from "@/features/integrations/components/attach/attach-input"
import { CreationIcon } from "@/features/integrations/components/badges/creation-icon"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

interface ItemSearchProps {
  attached: AttachedApp[]
  projectId: string | null
  provider: Provider
  onBack: () => void
  onChoose: (choice: AppChoice) => void
}

export function ItemSearch({
  attached,
  projectId,
  provider,
  onBack,
  onChoose,
}: ItemSearchProps) {
  const [search, setSearch] = useState("")
  const { items, isSearching, error } = useItemSearch(provider, search)
  const creations = useCreationChoices()
    .rankFor(projectId)
    .ranked.filter((choice) => attachedChoice(choice).provider === provider)
  const { label, itemsLabel } = INTEGRATION_DETAILS[provider]
  const available = items.filter(
    (item) =>
      !attached.some(
        (other) =>
          other.provider === provider && other.externalId === item.externalId
      )
  )
  const creatable = creations.filter(({ title }) => matchScore(title, search))

  return (
    <Command loop shouldFilter={false}>
      <AttachInput
        provider={provider}
        placeholder={`Search ${itemsLabel} in ${label}...`}
        value={search}
        onChange={setSearch}
        onBack={onBack}
      />
      <CommandList className="max-h-[min(24rem,max(12rem,calc(var(--available-height,100vh)-5rem)))]">
        {available.length > 0 && (
          <CommandGroup heading={`Your ${itemsLabel}`}>
            {available.map((item) => (
              <CommandItem
                key={item.externalId}
                value={item.externalId}
                onSelect={() =>
                  onChoose({
                    kind: "item",
                    provider,
                    externalId: item.externalId,
                    title: item.title,
                  })
                }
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
          </CommandGroup>
        )}
        {isSearching && (
          <div className="flex justify-center py-3">
            <Spinner />
          </div>
        )}
        {!isSearching && available.length === 0 && (
          <p className="px-2.5 py-4 text-center text-xs text-muted-foreground">
            {error?.message ?? `No ${itemsLabel} found in ${label}.`}
          </p>
        )}
        {!isSearching && creatable.length > 0 && (
          <CommandGroup heading="Create a new one">
            {creatable.map((choice) => (
              <CommandItem
                key={choice.title}
                value={choice.title}
                onSelect={() => onChoose(choice)}
              >
                <CreationIcon choice={choice} />
                <span className="truncate">{choice.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
