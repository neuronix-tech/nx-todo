import { useState } from "react"
import { open, save } from "@tauri-apps/plugin-dialog"

import { exportBackup } from "@/features/backups/services/export-backup"
import { openBackupsFolder } from "@/features/backups/services/open-backups-folder"
import { restoreBackup } from "@/features/backups/services/restore-backup"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { toDateKey } from "@/lib/format/dates"

import { SettingRow } from "@/components/data-display/setting-rows"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { successToast } from "@/components/feedback/form-toast"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

const FILE_FILTERS = [{ name: "nx-todo backup", extensions: ["db"] }]

export function BackupsCard() {
  const [restorePath, setRestorePath] = useState<string | null>(null)
  const { mutate: showFolder } = useDesktopMutation(openBackupsFolder)
  const { mutate: restore } = useDesktopMutation(restoreBackup)
  const { mutate: exportTo, isPending } = useDesktopMutation(exportBackup, {
    onSuccess: () => successToast("Backup exported."),
  })

  async function handleExport() {
    const path = await save({
      defaultPath: `nx-todo-${toDateKey(new Date())}.db`,
      filters: FILE_FILTERS,
    })
    if (path) exportTo(path)
  }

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
            onClick={() => void handleExport()}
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
