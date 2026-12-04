import { useState } from "react"
import { open } from "@tauri-apps/plugin-dialog"

import { FILE_FILTERS } from "@/features/backups/constants/file-filters"
import { useExportBackup } from "@/features/backups/hooks/use-export-backup"
import { openBackupsFolder } from "@/features/backups/services/open-backups-folder"
import { restoreBackup } from "@/features/backups/services/restore-backup"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { SettingRow } from "@/components/data-display/setting-rows"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

export function BackupsCard() {
  const [restorePath, setRestorePath] = useState<string | null>(null)
  const { mutate: showFolder } = useDesktopMutation(openBackupsFolder)
  const { mutate: restore } = useDesktopMutation(restoreBackup)
  const { exportBackup, isPending } = useExportBackup()

  async function handleChooseBackup() {
    setRestorePath(await open({ multiple: false, filters: FILE_FILTERS }))
  }

  return (
    <SettingsCard>
      <SettingRow
        label="Daily backups"
        control={
          <Button variant="outline" size="sm" onClick={() => showFolder()}>
            Show folder
          </Button>
        }
      />
      <SettingRow
        label="Export"
        hint="Saves a copy of everything wherever you choose."
        control={
          <Button
            variant="outline"
            size="sm"
            isLoading={isPending}
            onClick={exportBackup}
          >
            Export
          </Button>
        }
      />
      <SettingRow
        label="Restore"
        hint="Replaces everything here with a backup."
        control={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleChooseBackup()}
          >
            Restore
          </Button>
        }
      />
      <ConfirmDialog
        isOpen={restorePath !== null}
        onOpenChange={() => setRestorePath(null)}
        title="Restore this backup?"
        description="Your current tasks are replaced and nx-todo restarts."
        confirmLabel="Restore"
        onConfirm={() => restorePath && restore(restorePath)}
      />
    </SettingsCard>
  )
}
