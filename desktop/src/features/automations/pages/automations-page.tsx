import { Link } from "react-router"

import { useAutomationRuns } from "@/features/automations/queries/use-automation-runs"
import { useListSearch } from "@/hooks/data/use-list-search"
import { useAutomations } from "@/features/automations/queries/use-automations"

import { EditableList } from "@/components/data-display/editable-list"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { DeleteAutomationDialog } from "@/features/automations/components/dialogs/delete-automation-dialog"
import { AutomationRow } from "@/features/automations/components/list/automation-row"
import { RunRow } from "@/features/automations/components/list/run-row"
import { IconBolt, IconPlus } from "@tabler/icons-react"

export function AutomationsPage() {
  const { data: automations = [], isLoading } = useAutomations()
  const { data: runs = [] } = useAutomationRuns()
  const { search, matches } = useListSearch("Search automations...")
  const names = new Map(
    automations.map((automation) => [automation.id, automation.name])
  )

  return (
    <Page
      name="Automations"
      search={search}
      actions={
        <Button
          size="sm"
          nativeButton={false}
          render={<Link to="/automations/new" />}
        >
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
            description="Let nx-todo do the repetitive part: move a task when its work is done, or get notified when something becomes urgent."
            action={
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link to="/automations/new" />}
              >
                New automation
              </Button>
            }
          />
        ) : (
          <PageContent>
            <EditableList>
              {automations
                .filter(({ name }) => matches(name))
                .map((automation) => (
                  <AutomationRow key={automation.id} automation={automation} />
                ))}
            </EditableList>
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
      <DeleteAutomationDialog />
    </Page>
  )
}
