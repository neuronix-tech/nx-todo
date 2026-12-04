import { JOINING_RULES } from "@/features/duplicates/constants/joining-rules"
import { useDuplicates } from "@/features/duplicates/queries/use-duplicates"
import { setJoiningRule } from "@/features/duplicates/services/set-joining-rule"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { JoiningRule } from "@/types/bindings/duplicates"

import { SettingRow } from "@/components/data-display/setting-rows"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Switch } from "@/components/ui/switch"
import { DuplicateRow } from "@/features/duplicates/components/list/duplicate-row"

export function JoiningSection() {
  const { data: preferences } = usePreferences()
  const { data: duplicates = [] } = useDuplicates()
  const { data: tasks = [] } = useTasks()
  const { mutate: setRule } = useDesktopMutation(
    ({ rule, isEnabled }: { rule: JoiningRule; isEnabled: boolean }) =>
      setJoiningRule(rule, isEnabled)
  )

  return (
    <PageSection
      title="Duplicates"
      description="What becomes one task by itself. You can always merge tasks or move a source, and what you decide stays."
    >
      <SettingsCard>
        {JOINING_RULES.map(({ rule, label, hint }) => (
          <SettingRow
            key={rule}
            label={label}
            hint={hint}
            control={
              <Switch
                aria-label={label}
                checked={preferences?.joiningRules.includes(rule) ?? true}
                onCheckedChange={(isEnabled) => setRule({ rule, isEnabled })}
              />
            }
          />
        ))}
      </SettingsCard>
      {duplicates.length > 0 && (
        <ul aria-label="Possible duplicates" className="flex flex-col gap-1">
          {duplicates.map((duplicate) => {
            const task = tasks.find(({ id }) => id === duplicate.firstId)
            const other = tasks.find(({ id }) => id === duplicate.secondId)
            return (
              task &&
              other && (
                <DuplicateRow
                  key={duplicate.resourceId}
                  showsBoth
                  duplicate={duplicate}
                  task={task}
                  other={other}
                />
              )
            )
          })}
        </ul>
      )}
    </PageSection>
  )
}
