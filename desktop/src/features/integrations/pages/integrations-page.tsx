import { useIntegrations } from "@/features/integrations/queries/use-integrations"

import { DataLoading } from "@/components/feedback/data-loading"
import { PageContainer } from "@/components/layout/page-container"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { IntegrationCard } from "@/features/integrations/components/cards/integration-card"

const REFRESH_MS = 5000

export function IntegrationsPage() {
  const { data: integrations = [], isLoading } = useIntegrations(REFRESH_MS)

  return (
    <PageContainer title="Integrations">
      <PageContent>
        <PageSection
          title="Your apps"
          description="What you connect is available in every task, search and automation."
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
      </PageContent>
    </PageContainer>
  )
}
