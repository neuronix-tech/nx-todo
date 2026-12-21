import { useExportBackup } from "@/features/backups/hooks/use-export-backup"
import { openBackupsFolder } from "@/features/backups/services/open-backups-folder"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { FINISHED_LIMITS } from "@/features/preferences/constants/finished-limits"
import { useSaveFinishedLimit } from "@/features/preferences/queries/use-save-finished-limit"
import { useTags } from "@/features/tags/queries/use-tags"
import { useTagDialogStore } from "@/features/tags/store/tag-dialog-store"
import { checkForUpdate } from "@/features/updates/utils/check-for-update"
import { STATUS_CATEGORIES } from "@/features/workflow/constants/status-categories"
import { useStatusDialogStore } from "@/features/workflow/store/status-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { isDarkTheme, useThemeStore } from "@/store/theme/theme-store"

import { ToneDot } from "@/components/data-display/tone-dot"
import {
  IconCirclePlus,
  IconDownload,
  IconFolderOpen,
  IconHistory,
  IconKeyboard,
  IconRefresh,
  IconSunMoon,
  IconTag,
  IconTagPlus,
} from "@tabler/icons-react"

export function useSettingTransactions(): GlobalTransaction[] {
  const setShortcutsOpen = useCommandPaletteStore(
    (state) => state.setShortcutsOpen
  )
  const { theme, setTheme } = useThemeStore()
  const { exportBackup } = useExportBackup()
  const { mutate: showBackups } = useDesktopMutation(openBackupsFolder)
  const { mutate: saveLimit } = useSaveFinishedLimit()
  const openCreateStatus = useStatusDialogStore((state) => state.openCreate)
  const { openCreate: openCreateTag, openEdit: openEditTag } =
    useTagDialogStore()
  const { data: tags = [] } = useTags()

  function createStatus(value: string) {
    const category = STATUS_CATEGORIES.find((option) => option.value === value)
    if (category) openCreateStatus(category.value)
  }

  return [
    {
      code: "SE01",
      title: "Switch theme",
      area: "Settings",
      keywords: "dark light mode",
      icon: <IconSunMoon />,
      run: () => setTheme(isDarkTheme(theme) ? "light" : "dark"),
    },
    {
      code: "SE02",
      title: "Keyboard shortcuts",
      area: "Settings",
      icon: <IconKeyboard />,
      shortcut: "help",
      run: () => setShortcutsOpen(true),
    },
    {
      code: "SE03",
      title: "Export a backup",
      area: "Settings",
      icon: <IconDownload />,
      run: exportBackup,
    },
    {
      code: "SE04",
      title: "Show backups folder",
      area: "Settings",
      icon: <IconFolderOpen />,
      run: () => showBackups(),
    },
    {
      code: "SE05",
      title: "Check for updates",
      area: "Settings",
      keywords: "update new version upgrade",
      icon: <IconRefresh />,
      run: () => void checkForUpdate(true),
    },
    {
      code: "SE06",
      title: "New status",
      area: "Settings",
      keywords: "workflow column category",
      icon: <IconCirclePlus />,
      ask: {
        placeholder: "Choose the category of the status...",
        options: STATUS_CATEGORIES.map(
          ({ value, label, icon: CategoryIcon }) => ({
            value,
            label,
            icon: <CategoryIcon />,
          })
        ),
      },
      run: createStatus,
    },
    {
      code: "SE07",
      title: "New tag",
      area: "Settings",
      keywords: "label color",
      icon: <IconTagPlus />,
      run: openCreateTag,
    },
    {
      code: "SE08",
      title: "Edit a tag",
      area: "Settings",
      keywords: "label color rename",
      icon: <IconTag />,
      ask: {
        placeholder: "Choose the tag to edit...",
        options: tags.map((tag) => ({
          value: tag.id,
          label: tag.name,
          icon: <ToneDot color={tag.color} />,
        })),
      },
      run: (tagId: string) => {
        const tag = tags.find(({ id }) => id === tagId)
        if (tag) openEditTag(tag)
      },
    },
    ...FINISHED_LIMITS.map(({ value, code, action }) => ({
      code,
      title: action,
      area: "Settings",
      keywords: "completed done canceled older limit",
      icon: <IconHistory />,
      run: () => saveLimit(value),
    })),
  ]
}
