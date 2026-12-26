import { useImperativeHandle, useState, type Ref } from "react"

import type { SuggestionHandle } from "@/features/editor/types/suggestion-handle"
import type { SuggestionItem } from "@/features/editor/types/suggestion-item"
import { cn } from "@/lib/utils"

import { SuggestionOption } from "@/features/editor/components/menus/suggestion-option"

interface SuggestionListProps {
  label: string
  items: SuggestionItem[]
  className?: string
  ref?: Ref<SuggestionHandle>
  onChoose: (id: string) => void
}

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

export function SuggestionList({
  label,
  items,
  className,
  ref,
  onChoose,
}: SuggestionListProps) {
  const [position, setPosition] = useState(0)
  const active = Math.min(position, items.length - 1)

  function handleKey(key: string) {
    const item = items[active]
    if (!item) return false
    const move = MOVES[key]
    if (move) {
      setPosition((active + move + items.length) % items.length)
      return true
    }
    if (key !== "Enter" && key !== "Tab") return false
    onChoose(item.id)
    return true
  }

  useImperativeHandle(ref, () => ({ handleKey }))

  function handlePoint(id: string) {
    setPosition(items.findIndex((item) => item.id === id))
  }

  if (items.length === 0) return null

  return (
    <div
      role="listbox"
      aria-label={label}
      className={cn(
        "no-scrollbar max-h-72 w-52 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md",
        className
      )}
    >
      {items.map((item, index) => (
        <SuggestionOption
          key={item.id}
          item={item}
          isActive={index === active}
          onPoint={handlePoint}
          onChoose={onChoose}
        />
      ))}
    </div>
  )
}
