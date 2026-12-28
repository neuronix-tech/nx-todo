import type { SuggestionItem } from "@/features/editor/types/suggestion-item"
import { keepFocus } from "@/lib/pointer/keep-focus"
import { cn } from "@/lib/utils"

import { TruncatedText } from "@/components/data-display/truncated-text"

interface SuggestionOptionProps {
  item: SuggestionItem
  isActive: boolean
  onPoint: (id: string) => void
  onChoose: (id: string) => void
}

export function SuggestionOption({
  item,
  isActive,
  onPoint,
  onChoose,
}: SuggestionOptionProps) {
  function showActive(element: HTMLElement | null) {
    element?.scrollIntoView({ block: "nearest" })
  }

  function handlePointerMove() {
    onPoint(item.id)
  }

  function handleClick() {
    onChoose(item.id)
  }

  return (
    <div
      ref={isActive ? showActive : undefined}
      role="option"
      aria-selected={isActive}
      onPointerMove={handlePointerMove}
      onMouseDown={keepFocus}
      onClick={handleClick}
      className={cn(
        "flex h-7 items-center gap-2 rounded-md px-2 text-xs",
        isActive && "bg-accent text-accent-foreground"
      )}
    >
      {item.icon}
      <TruncatedText text={item.label} className="flex-1" />
      {item.detail && (
        <span className="shrink-0 text-muted-foreground">{item.detail}</span>
      )}
    </div>
  )
}
