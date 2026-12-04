import { useState } from "react"
import { useNavigate } from "react-router"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useAttachLink } from "@/features/integrations/hooks/use-attach-link"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { looksLikeLink } from "@/lib/links/looks-like-link"
import { matchScore } from "@/lib/search/match-score"
import type { Provider } from "@/types/bindings/integrations"
import type { Task } from "@/types/bindings/tasks"

import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconLink, IconPlugConnected } from "@tabler/icons-react"

interface IntegrationChoiceProps {
  task: Task
  onChoose: (provider: Provider) => void
  onDone: () => void
}

export function IntegrationChoice({
  task,
  onChoose,
  onDone,
}: IntegrationChoiceProps) {
  const [search, setSearch] = useState("")
  const { data: integrations } = useIntegrations()
  const { mutate: attach, isPending } = useAttachLink(task.id, onDone)
  const navigate = useNavigate()
  const active = (integrations ?? []).filter(
    (integration) => integration.isEnabled
  )
  const canPaste =
    looksLikeLink(search) && active.some(({ provider }) => provider === "link")

  function handleConnect() {
    onDone()
    void navigate("/integrations")
  }

  if (!integrations) return null

  return (
    <Command loop filter={matchScore}>
      <CommandInput
        autoFocus
        value={search}
        onValueChange={setSearch}
        disabled={isPending}
        placeholder="Choose an app, or paste a link..."
      />
      <CommandList className="max-h-96">
        {canPaste && (
          <CommandGroup forceMount>
            <CommandItem
              forceMount
              value="attach what was typed"
              onSelect={() => attach(search)}
            >
              <IconLink />
              <span className="truncate">Attach “{search.trim()}”</span>
            </CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading="Attach from">
          {active.map(({ provider }) => (
            <CommandItem
              key={provider}
              value={`${INTEGRATION_DETAILS[provider].label} ${INTEGRATION_DETAILS[provider].description}`}
              onSelect={() => onChoose(provider)}
            >
              <ResourceIcon provider={provider} />
              {INTEGRATION_DETAILS[provider].label}
              <span className="truncate text-muted-foreground">
                {INTEGRATION_DETAILS[provider].description}
              </span>
            </CommandItem>
          ))}
          <CommandItem
            value="connect another app integration"
            onSelect={handleConnect}
          >
            <IconPlugConnected />
            Connect another app
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}
