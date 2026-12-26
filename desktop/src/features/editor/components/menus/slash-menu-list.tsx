import type { Ref } from "react"

import type { Block } from "@/features/editor/constants/blocks"
import type { SuggestionHandle } from "@/features/editor/types/suggestion-handle"

import { SuggestionList } from "@/features/editor/components/menus/suggestion-list"

interface SlashMenuListProps {
  items: Block[]
  command: (block: Block) => void
  ref?: Ref<SuggestionHandle>
}

export function SlashMenuList({ items, command, ref }: SlashMenuListProps) {
  function handleChoose(label: string) {
    const block = items.find((current) => current.label === label)
    if (block) command(block)
  }

  return (
    <SuggestionList
      ref={ref}
      label="Insert"
      items={items.map((block) => ({
        id: block.label,
        label: block.label,
        icon: <block.icon className="size-3.5 text-muted-foreground" />,
      }))}
      onChoose={handleChoose}
    />
  )
}
