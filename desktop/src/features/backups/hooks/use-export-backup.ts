import { save } from "@tauri-apps/plugin-dialog"

import { FILE_FILTERS } from "@/features/backups/constants/file-filters"
import { exportBackup } from "@/features/backups/services/export-backup"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { toDateKey } from "@/lib/format/dates"

import { successToast } from "@/components/feedback/form-toast"

export function useExportBackup() {
  const { mutate, isPending } = useDesktopMutation(exportBackup, {
    onSuccess: () => successToast("Backup exported."),
  })

  async function chooseAndExport() {
    const path = await save({
      defaultPath: `nx-todo-${toDateKey(new Date())}.db`,
      filters: FILE_FILTERS,
    })
    if (path) mutate(path)
  }

  return { exportBackup: () => void chooseAndExport(), isPending }
}
