import { keySymbols } from "@/features/shortcuts/utils/key-symbols"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

export function ShortcutKeys({ keys }: { keys: string }) {
  return (
    <KbdGroup>
      {keySymbols(keys).map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </KbdGroup>
  )
}
