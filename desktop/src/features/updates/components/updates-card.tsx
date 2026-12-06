import { useEffect, useState } from "react"
import { getVersion } from "@tauri-apps/api/app"

import { checkForUpdate } from "@/features/updates/utils/check-for-update"
import { updateNow } from "@/features/updates/utils/update-now"
import { useUpdateStore } from "@/features/updates/store/update-store"

import { SettingRow } from "@/components/data-display/setting-rows"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

const HINTS = {
  idle: "nx-todo checks for updates when it opens and every few hours.",
  checking: "Checking for updates...",
  current: "You have the latest version.",
  installing: "Installing the update. The app restarts in a few seconds.",
  failed: "nx-todo couldn't reach the updates. Check your internet connection.",
}

export function UpdatesCard() {
  const [version, setVersion] = useState("")
  const { update, state } = useUpdateStore()

  useEffect(() => {
    void getVersion().then(setVersion)
  }, [])

  const hint =
    update && state === "idle"
      ? `Version ${update.version} is ready to install.`
      : HINTS[state]

  return (
    <SettingsCard>
      <SettingRow
        label={`Version ${version}`}
        hint={hint}
        control={
          update ? (
            <Button
              size="sm"
              isLoading={state === "installing"}
              onClick={() => void updateNow()}
            >
              Update now
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              isLoading={state === "checking"}
              onClick={() => void checkForUpdate(true)}
            >
              Check now
            </Button>
          )
        }
      />
    </SettingsCard>
  )
}
