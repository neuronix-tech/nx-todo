import { useState } from "react"

import { useCreationChoices } from "@/features/integrations/hooks/use-creation-choices"
import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import type {
  AppChoice,
  AttachedApp,
} from "@/features/integrations/types/app-choice"
import { looksLikeLink } from "@/lib/links/looks-like-link"
import { matchScore } from "@/lib/search/match-score"
import type { Provider } from "@/types/bindings/integrations"

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { CreationIcon } from "@/features/integrations/components/badges/creation-icon"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconLink, IconPlugConnected, IconX } from "@tabler/icons-react"

interface IntegrationChoiceProps {
  attached: AttachedApp[]
  projectId: string | null
  initialSearch: string
  onEnter: (provider: Provider) => void
  onChoose: (choice: AppChoice) => void
  onRemove: (app: AttachedApp) => void
  onConnect?: () => void
}

export function IntegrationChoice({
  attached,
  projectId,
  initialSearch,
  onEnter,
  onChoose,
  onRemove,
  onConnect,
}: IntegrationChoiceProps) {
  const [search, setSearch] = useState(initialSearch)
  const { data: integrations } = useIntegrations()
  const active = (integrations ?? []).filter(
    (integration) =>
      integration.isEnabled && integration.kinds.includes("items")
  )
  const link = search.trim()
  const { ranked, suggested } = useCreationChoices().rankFor(projectId)
  const creations = search.trim() ? ranked : suggested
  const canPaste =
    looksLikeLink(search) && active.some(({ provider }) => provider === "link")

  if (!integrations) return null

  return (
    <Command loop filter={matchScore}>
      <CommandInput
        autoFocus
        value={search}
        onValueChange={setSearch}
        placeholder="Choose an app, or paste a link..."
      />
      <CommandList className="max-h-[min(24rem,max(12rem,calc(var(--available-height,100vh)-5rem)))]">
        {canPaste && (
          <CommandGroup forceMount>
            <CommandItem
              forceMount
              value="attach what was typed"
              onSelect={() => onChoose({ kind: "link", link, title: link })}
            >
              <IconLink />
              <span className="truncate">Add the link “{link}”</span>
            </CommandItem>
          </CommandGroup>
        )}
        {creations.length > 0 && (
          <CommandGroup heading="Create a new one">
            {creations.map((choice) => (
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
        <CommandGroup heading="Link to">
          {active.map(({ provider }) => (
            <CommandItem
              key={provider}
              value={`${INTEGRATION_DETAILS[provider].label} ${INTEGRATION_DETAILS[provider].description}`}
              onSelect={() => onEnter(provider)}
            >
              <ResourceIcon provider={provider} />
              {INTEGRATION_DETAILS[provider].label}
              <span className="truncate text-muted-foreground">
                {INTEGRATION_DETAILS[provider].description}
              </span>
            </CommandItem>
          ))}
          {onConnect && (
            <CommandItem
              value="connect another app integration"
              onSelect={onConnect}
            >
              <IconPlugConnected />
              Connect another app
            </CommandItem>
          )}
        </CommandGroup>
        {attached.length > 0 && (
          <CommandGroup heading="Already linked">
            {attached.map((app) => (
              <CommandItem
                key={app.id}
                value={`remove detach unassign ${app.title} ${app.id}`}
                onSelect={() => onRemove(app)}
              >
                <ResourceIcon provider={app.provider} />
                <span className="min-w-0 flex-1 truncate">{app.title}</span>
                <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
                  Remove
                  <IconX className="size-3" />
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  )
}
