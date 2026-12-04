import type { KeyboardEvent } from "react"

import type { NewItem } from "@/types/bindings/integrations"
import type { Status } from "@/types/bindings/workflow"

import { ToneDot } from "@/components/data-display/tone-dot"
import { Checkbox } from "@/components/ui/checkbox"

interface NewItemRowProps {
  item: NewItem
  status: Status | undefined
  isChosen: boolean
  onChange: (isChosen: boolean) => void
}

export function NewItemRow({
  item,
  status,
  isChosen,
  onChange,
}: NewItemRowProps) {
  const detail = [item.detail, item.project]
    .filter((text, index, all) => text && all.indexOf(text) === index)
    .join(" · ")

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.metaKey) return
    event.preventDefault()
    onChange(!isChosen)
  }

  return (
    <li>
      <label className="flex h-9 items-center gap-3 px-5 text-xs hover:bg-muted/50">
        <Checkbox
          aria-label={item.title}
          checked={isChosen}
          onCheckedChange={onChange}
          onKeyDown={handleKeyDown}
        />
        <span className="min-w-0 truncate">{item.title}</span>
        <span className="min-w-0 shrink-[2] truncate text-muted-foreground">
          {detail}
        </span>
        <span className="ml-auto flex max-w-40 shrink-0 items-center gap-1.5 text-muted-foreground">
          {item.joins === null ? (
            <>
              <ToneDot color={status?.color ?? "zinc"} />
              {status?.name}
            </>
          ) : (
            <span className="truncate">Joins {item.joins}</span>
          )}
        </span>
      </label>
    </li>
  )
}
