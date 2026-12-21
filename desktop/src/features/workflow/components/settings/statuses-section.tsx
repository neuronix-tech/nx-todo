import { STATUS_CATEGORIES } from "@/features/workflow/constants/status-categories"
import { useStatusTaskCounts } from "@/features/workflow/hooks/use-status-task-counts"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { FinishedLimitRow } from "@/features/preferences/components/finished-limit-row"
import { StatusCategoryList } from "@/features/workflow/components/settings/status-category-list"

export function StatusesSection() {
  const { data: statuses = [] } = useStatuses()
  const taskCounts = useStatusTaskCounts()

  return (
    <PageSection
      title="Statuses"
      description="Every status belongs to one of five categories. Drag a status to change its order inside its category."
    >
      <div className="divide-y overflow-hidden rounded-lg border bg-card">
        {STATUS_CATEGORIES.map(({ value, label }) => (
          <StatusCategoryList
            key={value}
            category={value}
            label={label}
            statuses={statuses.filter((status) => status.category === value)}
            taskCounts={taskCounts}
          />
        ))}
      </div>
      <SettingsCard>
        <FinishedLimitRow />
      </SettingsCard>
    </PageSection>
  )
}
