import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import { useAlarms } from "@/features/alarms/queries/use-alarms"
import {
  alarmState,
  type AlarmState,
} from "@/features/alarms/utils/alarm-state"
import { describePlan } from "@/features/alarms/utils/describe-plan"
import { formatAlarmTime } from "@/features/alarms/utils/format-alarm-time"
import { sortAlarms } from "@/features/alarms/utils/sort-alarms"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { taskCode } from "@/features/tasks/utils/task-code"
import { useListSearch } from "@/hooks/data/use-list-search"
import { useNow } from "@/hooks/dates/use-now"

import { EmptyFilterState } from "@/components/data-display/empty-filter-state"
import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { DataLoading } from "@/components/feedback/data-loading"
import { Page } from "@/components/layout/page"
import { PageContent, PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { AlarmList } from "@/features/alarms/components/list/alarm-list"
import { AlarmRow } from "@/features/alarms/components/list/alarm-row"
import { IconAlarm } from "@tabler/icons-react"

const SECTIONS: { state: AlarmState; title: string }[] = [
  { state: "ringing", title: "Ringing" },
  { state: "snoozed", title: "Snoozed" },
  { state: "on", title: "Next" },
  { state: "off", title: "Off" },
]

export function AlarmsPage() {
  const now = useNow()
  const { data: alarms = [], isLoading } = useAlarms()
  const { data: tasks = [] } = useTasks()
  const { remove } = useAlarmActions()
  const shortcut = useShortcutLabel("setAlarm")
  const { search, matches } = useListSearch("Search alarms...")
  const tasksById = new Map(tasks.map((task) => [task.id, task]))
  const shown = sortAlarms(alarms).filter((alarm) => {
    const task = tasksById.get(alarm.taskId)
    return matches(
      [
        formatAlarmTime(alarm.time),
        describePlan(alarm, now),
        task?.title,
        task && taskCode(task),
      ].join(" ")
    )
  })

  return (
    <Page name="Alarms" search={search}>
      <DataLoading isLoading={isLoading}>
        {alarms.length === 0 ? (
          <NoDataEmptyState
            icon={<IconAlarm />}
            title="No alarms yet"
            description={`An alarm rings at the time you choose and opens its task. Select a task and press ${shortcut}, then type a time like 5pm or tomorrow 9am.`}
          />
        ) : shown.length === 0 ? (
          <EmptyFilterState
            description="No alarm matches your search."
            onClearFilters={() => search.onChange("")}
          />
        ) : (
          <PageContent>
            {SECTIONS.map(({ state, title }) => {
              const group = shown.filter((alarm) => alarmState(alarm) === state)
              if (group.length === 0) return null
              return (
                <PageSection
                  key={state}
                  title={title}
                  actions={
                    state === "off" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(group)}
                      >
                        Delete all
                      </Button>
                    )
                  }
                >
                  <AlarmList>
                    {group.map((alarm) => (
                      <AlarmRow
                        key={alarm.id}
                        alarm={alarm}
                        task={tasksById.get(alarm.taskId)}
                      />
                    ))}
                  </AlarmList>
                </PageSection>
              )
            })}
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>
                <Kbd>↑</Kbd> <Kbd>↓</Kbd> move
              </span>
              <span>
                <Kbd>↵</Kbd> edit
              </span>
              <span>
                <Kbd>Space</Kbd> turn on or off
              </span>
              <span>
                <Kbd>⌫</Kbd> delete
              </span>
            </p>
          </PageContent>
        )}
      </DataLoading>
    </Page>
  )
}
