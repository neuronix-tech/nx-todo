import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"

import { IconArrowRight } from "@tabler/icons-react"

type AskScope = Extract<PaletteScope, { kind: "ask" }>

export function useAnswerEntries(
  scope: AskScope | null,
  search: string,
  onRun: (action: () => void) => void
): PaletteEntry[] {
  if (!scope) return []
  const text = search.trim()
  const written = text
    ? [{ value: text, label: text, icon: <IconArrowRight /> }]
    : []

  const { options, suggest } = scope.question
  const answers = suggest ? suggest(text) : (options ?? written)

  return answers.map((option) => ({
    id: `answer ${option.value}`,
    group: scope.title,
    icon: option.icon,
    title: option.label,
    context: "detail" in option ? option.detail : undefined,
    select: () => onRun(() => scope.answer(option.value)),
  }))
}
