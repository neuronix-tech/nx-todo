import {
  FIXED_SHORTCUTS,
  SHORTCUT_ACTION_IDS,
  SHORTCUT_ACTIONS,
} from "@/features/shortcuts/constants/shortcut-actions"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { ShortcutKeys } from "@/features/shortcuts/components/shortcut-keys"

const GROUPS = [
  { id: "anywhere", title: "Anywhere" },
  { id: "task", title: "Selected task" },
  { id: "pages", title: "Pages" },
  { id: "newTask", title: "New task" },
]

export function ShortcutsDialog() {
  const isOpen = useCommandPaletteStore((state) => state.isShortcutsOpen)
  const setOpen = useCommandPaletteStore((state) => state.setShortcutsOpen)
  const custom = useShortcutStore((state) => state.custom)
  const shortcuts = [
    ...SHORTCUT_ACTION_IDS.map((action) => ({
      ...SHORTCUT_ACTIONS[action],
      keys: shortcutKeys(custom, action),
    })),
    ...FIXED_SHORTCUTS,
  ]

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={setOpen}
      title="Keyboard shortcuts"
      description="You can change these shortcuts in Settings."
      size="3xl"
    >
      <div className="grid grid-cols-3 gap-8 overflow-y-auto px-4 pt-2 pb-5">
        {GROUPS.map((group) => (
          <section key={group.id} className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">
              {group.title}
            </h3>
            {shortcuts
              .filter((shortcut) => shortcut.group === group.id)
              .map((shortcut) => (
                <div
                  key={shortcut.label}
                  className="flex items-center justify-between text-xs"
                >
                  {shortcut.label}
                  <ShortcutKeys keys={shortcut.keys} />
                </div>
              ))}
          </section>
        ))}
      </div>
    </AppDialog>
  )
}
