import { GLOBAL_SHORTCUTS } from "@/features/preferences/constants/global-shortcuts"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { recordGlobalShortcut } from "@/features/preferences/services/record-global-shortcut"
import { saveGlobalShortcut } from "@/features/preferences/services/save-global-shortcut"
import { readShortcut } from "@/features/preferences/utils/read-shortcut"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useThemeStore, type Theme } from "@/store/theme/theme-store"

import { successToast } from "@/components/feedback/form-toast"
import { NotificationsRow } from "@/features/notifications/components/notifications-row"
import { SettingRow } from "@/components/data-display/setting-rows"
import { SettingsCard } from "@/components/layout/settings-card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ShortcutRecorder } from "@/features/shortcuts/components/shortcut-recorder"

const THEMES: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

export function PreferencesCard() {
  const { theme, setTheme } = useThemeStore()
  const { data: preferences } = usePreferences()
  const { mutate: saveShortcut } = useDesktopMutation(saveGlobalShortcut, {
    onSuccess: () => successToast("Shortcut saved."),
  })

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
      {GLOBAL_SHORTCUTS.map(({ shortcut, preference, label, hint }) => (
        <SettingRow
          key={shortcut}
          label={label}
          hint={hint}
          control={
            <ShortcutRecorder
              label={label}
              keys={preferences?.[preference] ?? ""}
              readKeys={readShortcut}
              onRecord={(keys) => saveShortcut({ shortcut, keys })}
              listenOutside={recordGlobalShortcut}
            />
          }
        />
      ))}
      <NotificationsRow />
    </SettingsCard>
  )
}
