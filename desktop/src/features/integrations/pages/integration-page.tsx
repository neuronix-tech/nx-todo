import { Navigate, useParams } from "react-router"

import {
  INTEGRATION_DETAILS,
  isProvider,
} from "@/features/integrations/constants/integration-details"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"

import { DataLoading } from "@/components/feedback/data-loading"
import { PageContainer } from "@/components/layout/page-container"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { IntegrationActions } from "@/features/integrations/components/settings/integration-actions"
import { IntegrationSwitch } from "@/features/integrations/components/settings/integration-switch"
import { StatusMappingRow } from "@/features/integrations/components/settings/status-mapping-row"
import { SyncSettingsCard } from "@/features/integrations/components/settings/sync-settings-card"

export function IntegrationPage() {
  const { provider } = useParams()
  const { data: integrations, isLoading } = useIntegrations()
  const integration = integrations?.find(
    (current) => current.provider === provider
  )

  if (!isProvider(provider)) return <Navigate to="/integrations" replace />
  const detail = INTEGRATION_DETAILS[provider]

  return (
    <PageContainer
      title={detail.label}
      breadcrumbs={[{ label: "Integrations", href: "/integrations" }]}
      actions={integration && <IntegrationSwitch integration={integration} />}
    >
      <DataLoading isLoading={isLoading}>
        {integration && (
          <PageContent>
            <PageSection title="Sync">
              <SyncSettingsCard integration={integration} />
            </PageSection>
            <IntegrationActions provider={integration.provider} />
            {integration.mappings.length > 0 && (
              <PageSection
                title="Statuses"
                description={`Choose the status that matches each ${detail.itemLabel}. Ignored ones are not imported.`}
              >
                <SettingsCard>
                  {integration.mappings.map((mapping) => (
                    <StatusMappingRow
                      key={mapping.externalStatus}
                      provider={provider}
                      mapping={mapping}
                    />
                  ))}
                </SettingsCard>
              </PageSection>
            )}
          </PageContent>
        )}
      </DataLoading>
    </PageContainer>
  )
}
