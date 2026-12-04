import type { ReactNode } from "react"

import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { keySymbols } from "@/features/shortcuts/utils/key-symbols"
import {
  shortcutKeys,
  useShortcutStore,
} from "@/features/shortcuts/store/shortcut-store"

import { CommandItem, CommandShortcut } from "@/components/ui/command"

interface PaletteLinkProps {
  icon: ReactNode
  label: string
  detail?: string
  shortcut?: ShortcutAction
  onSelect: () => void
}

export function PaletteLink({
  icon,
  label,
  detail,
  shortcut,
  onSelect,
}: PaletteLinkProps) {
  const custom = useShortcutStore((state) => state.custom)

  return (
    <CommandItem
      value={`go to ${label} ${detail ?? "page"}`}
      onSelect={onSelect}
    >
      {icon}
      <span className="truncate">{label}</span>
      {detail && <span className="text-muted-foreground">{detail}</span>}
      {shortcut && (
        <CommandShortcut>
          {keySymbols(shortcutKeys(custom, shortcut)).join("")}
        </CommandShortcut>
      )}
    </CommandItem>
  )
}
