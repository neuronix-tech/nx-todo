import { Navigate, useParams } from "react-router"

import {
  INTEGRATION_DETAILS,
  isProvider,
} from "@/features/integrations/constants/integration-details"
import { useIntegrations } from "@/features/integrations/queries/use-integrations"

import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { SyncReview } from "@/features/integrations/components/review/sync-review"
import { GoogleCalendarCard } from "@/features/integrations/components/settings/google-calendar-card"
import { IntegrationActions } from "@/features/integrations/components/settings/integration-actions"
import { IntegrationSwitch } from "@/features/integrations/components/settings/integration-switch"
import { LinearKeyCard } from "@/features/integrations/components/settings/linear-key-card"
import { RemoveImported } from "@/features/integrations/components/settings/remove-imported"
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
    <Page
      name={detail.label}
      breadcrumbs={[{ label: "Integrations", href: "/integrations" }]}
      actions={integration && <IntegrationSwitch integration={integration} />}
    >
      <DataLoading isLoading={isLoading}>
        {integration && (
          <PageContent>
            {integration.isEnabled && integration.kinds.includes("items") && (
              <SyncReview key={provider} integration={integration} />
            )}
            {integration.isEnabled && provider === "google-calendar" && (
              <GoogleCalendarCard />
            )}
            {!integration.isEnabled && (
              <PageSection title="Not connected">
                <p className="text-xs/relaxed text-muted-foreground">
                  Turn on {detail.label} at the top of this page to connect it.{" "}
                  {detail.description}
                </p>
              </PageSection>
            )}
            {detail.settings.length > 0 && (
              <PageSection title="Settings">
                <SyncSettingsCard integration={integration} />
              </PageSection>
            )}
            {integration.mappings.length > 0 && (
              <PageSection
                title="Statuses"
                description={`Choose which status your tasks get for each ${detail.itemLabel}.`}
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
            {provider === "linear" && <LinearKeyCard />}
            <IntegrationActions provider={integration.provider} />
            {integration.kinds.includes("items") && (
              <RemoveImported provider={integration.provider} />
            )}
          </PageContent>
        )}
      </DataLoading>
    </Page>
  )
}
