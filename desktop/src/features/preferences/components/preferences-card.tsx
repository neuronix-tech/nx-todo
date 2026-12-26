import { GLOBAL_SHORTCUTS } from "@/features/preferences/constants/global-shortcuts"
import { useThemeStore, type Theme } from "@/store/theme/theme-store"

import { GlobalShortcutRow } from "@/features/preferences/components/global-shortcut-row"
import { NotificationsRow } from "@/features/notifications/components/notifications-row"
import { SettingRow } from "@/components/data-display/setting-rows"
import { SettingsCard } from "@/components/layout/settings-card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

export function PreferencesCard() {
  const { theme, setTheme } = useThemeStore()

  function handleThemeChange([value]: string[]) {
    const option = THEMES.find((current) => current.value === value)
    if (option) setTheme(option.value)
  }

  return (
    <SettingsCard>
      <SettingRow
        label="Theme"
        control={
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[theme]}
            onValueChange={handleThemeChange}
          >
            {THEMES.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        }
      />
      {GLOBAL_SHORTCUTS.map((option) => (
        <GlobalShortcutRow key={option.shortcut} option={option} />
      ))}
      <NotificationsRow />
    </SettingsCard>
  )
}
