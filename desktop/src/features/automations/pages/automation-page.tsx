import { Navigate, useParams } from "react-router"

import { useAutomations } from "@/features/automations/queries/use-automations"

import { Page } from "@/components/layout/page"
import { PageContent } from "@/components/layout/page-section"
import { AutomationForm } from "@/features/automations/components/forms/automation-form"

export function AutomationPage() {
  const { id } = useParams()
  const { data: automations } = useAutomations()
  const isNew = id === "new"
  const automation = automations?.find((current) => current.id === id) ?? null

  if (!isNew && automations && !automation) {
    return <Navigate to="/automations" replace />
  }

  return (
    <Page
      name={automation?.name ?? "New automation"}
      breadcrumbs={[{ label: "Automations", href: "/automations" }]}
    >
      {(isNew || automation) && (
        <PageContent>
          <AutomationForm key={id} automation={automation} />
        </PageContent>
      )}
    </Page>
  )
}
