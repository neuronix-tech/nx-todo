import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"
import { keySymbols } from "@/features/shortcuts/utils/key-symbols"

import { CommandItem, CommandShortcut } from "@/components/ui/command"

export function PaletteRow({ entry }: { entry: PaletteEntry }) {
  const custom = useShortcutStore((state) => state.custom)
  const keys =
    entry.globalKeys ?? (entry.shortcut && shortcutKeys(custom, entry.shortcut))

  return (
    <CommandItem value={entry.id} onSelect={entry.select}>
      {entry.icon}
      <span className="truncate">{entry.title}</span>
      {entry.context && (
        <span className="shrink-0 text-muted-foreground">{entry.context}</span>
      )}
      <CommandShortcut className="flex shrink-0 items-center gap-3">
        {keys && <span>{keySymbols(keys).join("")}</span>}
        {entry.code && <span className="font-mono">{entry.code}</span>}
      </CommandShortcut>
    </CommandItem>
  )
}
