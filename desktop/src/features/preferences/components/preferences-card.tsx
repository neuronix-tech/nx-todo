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

  function handleCaptureRecord(keys: string) {
    saveShortcut({ shortcut: "capture", keys })
  }

  function handleOpenRecord(keys: string) {
    saveShortcut({ shortcut: "open", keys })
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
      <SettingRow
        label="Quick capture"
        hint="Press this shortcut in any application to create a task on the display where the mouse is. Press it again there to hide the form."
        control={
          <ShortcutRecorder
            label="Quick capture"
            keys={preferences?.captureShortcut ?? ""}
            readKeys={readShortcut}
            onRecord={handleCaptureRecord}
            listenOutside={recordGlobalShortcut}
          />
        }
      />
      <SettingRow
        label="Open nx-todo"
        hint="Press this shortcut in any application to open nx-todo on the display where the mouse is. Press it again there to hide nx-todo."
        control={
          <ShortcutRecorder
            label="Open nx-todo"
            keys={preferences?.openShortcut ?? ""}
            readKeys={readShortcut}
            onRecord={handleOpenRecord}
            listenOutside={recordGlobalShortcut}
          />
        }
      />
      <NotificationsRow />
    </SettingsCard>
  )
}
