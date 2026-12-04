import { useImperativeHandle, useState, type Ref } from "react"

import type { Block } from "@/features/editor/constants/blocks"
import type { SlashMenuHandle } from "@/features/editor/types/slash-menu-handle"
import { cn } from "@/lib/utils"

interface SlashMenuListProps {
  items: Block[]
  command: (block: Block) => void
  ref?: Ref<SlashMenuHandle>
}

const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1 }

export function SlashMenuList({ items, command, ref }: SlashMenuListProps) {
  const [position, setPosition] = useState(0)
  const active = Math.min(position, items.length - 1)

  function handleKey(key: string) {
    const block = items[active]
    if (!block) return false
    const move = MOVES[key]
    if (move) {
      setPosition((active + move + items.length) % items.length)
      return true
    }
    if (key !== "Enter" && key !== "Tab") return false
    command(block)
    return true
  }

  useImperativeHandle(ref, () => ({ handleKey }))

  function showActive(element: HTMLElement | null) {
    element?.scrollIntoView({ block: "nearest" })
  }

  if (items.length === 0) return null

  return (
    <div
      role="listbox"
      aria-label="Insert"
      className="no-scrollbar max-h-72 w-52 overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
    >
      {items.map((block, index) => (
        <div
          key={block.label}
          ref={index === active ? showActive : undefined}
          role="option"
          aria-selected={index === active}
          onPointerMove={() => setPosition(index)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => command(block)}
          className={cn(
            "flex h-7 items-center gap-2 rounded-md px-2 text-xs",
            index === active && "bg-accent text-accent-foreground"
          )}
        >
          <block.icon className="size-3.5 text-muted-foreground" />
          {block.label}
        </div>
      ))}
    </div>
  )
}
