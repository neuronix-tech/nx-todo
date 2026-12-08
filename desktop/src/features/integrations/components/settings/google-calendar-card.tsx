import { useGoogleCalendarName } from "@/features/integrations/queries/use-google-calendar-name"
import {
  WORK_END_HOUR,
  WORK_START_HOUR,
} from "@/features/integrations/utils/calendar/find-free-slot"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"

import { SettingRow } from "@/components/data-display/setting-rows"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Kbd } from "@/components/ui/kbd"

function hourLabel(hour: number): string {
  return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`
}

export function GoogleCalendarCard() {
  const { data: name, error } = useGoogleCalendarName(true)
  const shortcut = useShortcutLabel("scheduleTask")
  const account = error
    ? error.message
    : name
      ? `New events go to ${name}, your main calendar.`
      : "Reading your calendar..."

  return (
    <PageSection
      title="Your calendar"
      description="Give a task its time in your calendar. The time shows in the task's properties, under Scheduled."
    >
      <SettingsCard>
        <SettingRow label="Google account" hint={account} control={null} />
        <SettingRow
          label="Schedule a task"
          hint={`On a task, press ${shortcut}, or use GC01 in search (⌘K). A task has one time. Enter takes the next free hour between ${hourLabel(WORK_START_HOUR)} and ${hourLabel(WORK_END_HOUR)}, or type a time like “fri 3pm” or “tomorrow 10:30 for 30m”.`}
          control={<Kbd>{shortcut}</Kbd>}
        />
        <SettingRow
          label="When you delete the task"
          hint="Its upcoming event is deleted too. Past events and events someone else organizes stay in your calendar."
          control={null}
        />
      </SettingsCard>
    </PageSection>
  )
}
