import type { KeyboardEvent } from "react"

import { useStatuses } from "@/features/workflow/queries/use-statuses"
import type { NewItem } from "@/types/bindings/integrations"

import { NewItemRow } from "@/features/integrations/components/review/new-item-row"

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

interface NewItemListProps {
  items: NewItem[]
  leftOut: Set<string>
  onChange: (leftOut: Set<string>) => void
}

export function NewItemList({ items, leftOut, onChange }: NewItemListProps) {
  const { data: statuses = [] } = useStatuses()

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const move = MOVES[event.key]
    if (!move) return
    event.preventDefault()
    const boxes = [
      ...event.currentTarget.querySelectorAll<HTMLElement>("[role=checkbox]"),
    ]
    const current = boxes.findIndex((box) => box === document.activeElement)
    boxes[current + move]?.focus()
  }

  function handleChange(id: string, isChosen: boolean) {
    const next = new Set(leftOut)
    if (isChosen) next.delete(id)
    else next.add(id)
    onChange(next)
  }

  return (
    <ul
      aria-label="New items"
      onKeyDown={handleKeyDown}
      className="max-h-72 overflow-y-auto border-t py-1"
    >
      {items.map((item) => (
        <NewItemRow
          key={item.externalId}
          item={item}
          status={statuses.find(({ id }) => id === item.statusId)}
          isChosen={!leftOut.has(item.externalId)}
          onChange={(isChosen) => handleChange(item.externalId, isChosen)}
        />
      ))}
    </ul>
  )
}
