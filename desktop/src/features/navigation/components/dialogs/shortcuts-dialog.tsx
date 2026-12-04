import { SHORTCUT_GROUPS } from "@/features/navigation/constants/shortcuts"
import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"

import { AppDialog } from "@/components/dialogs/app-dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function ShortcutsDialog() {
  const isOpen = useCommandPaletteStore((state) => state.isShortcutsOpen)
  const setOpen = useCommandPaletteStore((state) => state.setShortcutsOpen)

  return (
    <AppDialog
      isOpen={isOpen}
      onOpenChange={setOpen}
      title="Keyboard shortcuts"
      size="xl"
    >
      <div className="grid grid-cols-2 gap-8 overflow-y-auto px-4 pt-2 pb-5">
        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title} className="flex flex-col gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">
              {group.title}
            </h3>
            {group.shortcuts.map((shortcut) => (
              <div
                key={shortcut.label}
                className="flex items-center justify-between text-xs"
              >
                {shortcut.label}
                <KbdGroup>
                  {shortcut.keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </KbdGroup>
              </div>
            ))}
          </section>
        ))}
      </div>
    </AppDialog>
  )
}
