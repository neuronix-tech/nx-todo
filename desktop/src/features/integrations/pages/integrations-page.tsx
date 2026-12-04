import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useListSearch } from "@/hooks/data/use-list-search"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"

import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { JoiningSection } from "@/features/duplicates/components/settings/joining-section"
import { IntegrationCard } from "@/features/integrations/components/cards/integration-card"

const REFRESH_MS = 5000

export function IntegrationsPage() {
  const { data: integrations = [], isLoading } = useIntegrations(REFRESH_MS)

  const { search, matches } = useListSearch("Search apps...")

  return (
    <Page name="Integrations" search={search}>
      <PageContent>
        <PageSection
          title="Your apps"
          description="What you connect is available in every task, search and automation."
        >
          <DataLoading isLoading={isLoading}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-3">
              {integrations
                .filter(({ provider }) =>
                  matches(INTEGRATION_DETAILS[provider].label)
                )
                .map((integration) => (
                  <IntegrationCard
                    key={integration.provider}
                    integration={integration}
                  />
                ))}
            </div>
          </DataLoading>
        </PageSection>
        <JoiningSection />
      </PageContent>
    </Page>
  )
}
