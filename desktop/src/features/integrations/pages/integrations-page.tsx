import { LINK_PROVIDERS } from "@/features/integrations/constants/link-providers"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"
import { resourceProvider } from "@/features/resources/constants/providers"

import { DataLoading } from "@/components/feedback/data-loading"
import { PageContainer } from "@/components/layout/page-container"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { IntegrationCard } from "@/features/integrations/components/cards/integration-card"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"

const REFRESH_MS = 5000

export function IntegrationsPage() {
  const { data: integrations = [], isLoading } = useIntegrations(REFRESH_MS)

  return (
    <PageContainer title="Integrations">
      <PageContent>
        <PageSection
          title="Synced"
          description="Their items become tasks and stay up to date in both places."
        >
          <DataLoading isLoading={isLoading}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-3">
              {integrations.map((integration) => (
                <IntegrationCard
                  key={integration.provider}
                  integration={integration}
                />
              ))}
            </div>
          </DataLoading>
        </PageSection>
        <PageSection
          title="Links"
          description="Paste one into any task and open it with a click. No setup needed."
        >
          <ul className="grid grid-cols-4 gap-2">
            {LINK_PROVIDERS.map((provider) => (
              <li
                key={provider}
                className="flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-xs"
              >
                <ResourceIcon provider={provider} />
                {resourceProvider(provider).label}
              </li>
            ))}
          </ul>
        </PageSection>
      </PageContent>
    </PageContainer>
  )
}
