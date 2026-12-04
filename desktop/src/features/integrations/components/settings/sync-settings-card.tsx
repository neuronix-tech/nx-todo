import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { saveSyncSettings } from "@/features/integrations/services/save-sync-settings"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type {
  IntegrationOverview,
  SyncSettings,
} from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { SettingsCard } from "@/components/layout/settings-card"
import { Switch } from "@/components/ui/switch"

export function SyncSettingsCard({
  integration,
}: {
  integration: IntegrationOverview
}) {
  const { provider, settings } = integration
  const { mutate } = useDesktopMutation((next: SyncSettings) =>
    saveSyncSettings(provider, next)
  )

  return (
    <SettingsCard>
      {INTEGRATION_DETAILS[provider].settings.map((setting) => (
        <SettingRow
          key={setting.key}
          label={setting.label}
          hint={setting.hint}
          control={
            <Switch
              aria-label={setting.label}
              checked={settings[setting.key]}
              onCheckedChange={(isOn) =>
                mutate({ ...settings, [setting.key]: isOn })
              }
            />
          }
        />
      ))}
    </SettingsCard>
  )
}
