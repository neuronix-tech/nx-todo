import { useCommandPaletteStore } from "@/features/navigation/store/command-palette-store"

import { CommandDialog } from "@/components/ui/command"
import { PaletteContent } from "@/features/navigation/components/palette/palette-content"

export function CommandPalette() {
  const isOpen = useCommandPaletteStore((state) => state.isOpen)
  const opening = useCommandPaletteStore((state) => state.opening)
  const setOpen = useCommandPaletteStore((state) => state.setOpen)

  return (
    <CommandDialog
      open={isOpen}
      onOpenChange={setOpen}
      className="top-[12%] sm:max-w-2xl"
    >
      <PaletteContent key={opening} onClose={() => setOpen(false)} />
    </CommandDialog>
  )
}
