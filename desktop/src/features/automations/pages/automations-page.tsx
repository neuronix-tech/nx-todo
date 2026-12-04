import { useAutomationRuns } from "@/features/automations/queries/use-automation-runs"
import { useAutomations } from "@/features/automations/queries/use-automations"
import { useAutomationDialogStore } from "@/features/automations/store/automation-dialog-store"

import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { DataLoading } from "@/components/feedback/data-loading"
import { PageContainer } from "@/components/layout/page-container"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { AutomationDialog } from "@/features/automations/components/dialogs/automation-dialog"
import { DeleteAutomationDialog } from "@/features/automations/components/dialogs/delete-automation-dialog"
import { AutomationRow } from "@/features/automations/components/list/automation-row"
import { RunRow } from "@/features/automations/components/list/run-row"
import { IconBolt, IconPlus } from "@tabler/icons-react"

export function AutomationsPage() {
  const { data: automations = [], isLoading } = useAutomations()
  const { data: runs = [] } = useAutomationRuns()
  const openCreate = useAutomationDialogStore((state) => state.openCreate)
  const names = new Map(
    automations.map((automation) => [automation.id, automation.name])
  )

  return (
    <PageContainer
      title="Automations"
      actions={
        <Button size="sm" onClick={openCreate}>
          <IconPlus />
          Automation
        </Button>
      }
    >
      <DataLoading isLoading={isLoading}>
        {automations.length === 0 ? (
          <NoDataEmptyState
            icon={<IconBolt />}
            title="No automations yet"
            description="Let nx-todo do the repetitive part: move a task when an agent finishes, or get notified when something becomes urgent."
            action={
              <Button variant="outline" onClick={openCreate}>
                New automation
              </Button>
            }
          />
        ) : (
          <PageContent>
            <ul className="divide-y rounded-lg border bg-card">
              {automations.map((automation) => (
                <AutomationRow key={automation.id} automation={automation} />
              ))}
            </ul>
            {runs.length > 0 && (
              <PageSection title="Recent runs">
                <ul className="divide-y rounded-lg border bg-card">
                  {runs.map((run) => (
                    <RunRow
                      key={run.id}
                      run={run}
                      automationName={names.get(run.automationId) ?? ""}
                    />
                  ))}
                </ul>
              </PageSection>
            )}
          </PageContent>
        )}
      </DataLoading>
      <AutomationDialog />
      <DeleteAutomationDialog />
    </PageContainer>
  )
}
