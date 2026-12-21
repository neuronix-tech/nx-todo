import { FINISHED_LIMITS } from "@/features/preferences/constants/finished-limits"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { useSaveFinishedLimit } from "@/features/preferences/queries/use-save-finished-limit"

import { SettingRow } from "@/components/data-display/setting-rows"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export function FinishedLimitRow() {
  const { data: preferences } = usePreferences()
  const { mutate: saveLimit } = useSaveFinishedLimit()

  function handleChange([value]: string[]) {
    const limit = FINISHED_LIMITS.find((option) => option.value === value)
    if (limit) saveLimit(limit.value)
  }

  return (
    <SettingRow
      label="Show finished tasks"
      hint="Older tasks leave every page except the page of their status. Search finds all of them."
      control={
        <ToggleGroup
          aria-label="Show finished tasks"
          variant="outline"
          size="sm"
          spacing={0}
          value={preferences ? [preferences.finishedLimit] : []}
          onValueChange={handleChange}
        >
          {FINISHED_LIMITS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
    />
  )
}
