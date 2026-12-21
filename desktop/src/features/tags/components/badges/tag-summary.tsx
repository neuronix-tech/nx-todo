import { countOf } from "@/lib/format/count-of"
import type { Tag } from "@/types/bindings/tags"

import { ToneDot } from "@/components/data-display/tone-dot"
import { IconTag } from "@tabler/icons-react"

interface TagSummaryProps {
  tags: Tag[]
  emptyLabel: string
}

export function TagSummary({ tags, emptyLabel }: TagSummaryProps) {
  const [first] = tags
  if (!first) {
    return (
      <>
        <IconTag />
        <span className="truncate">{emptyLabel}</span>
      </>
    )
  }

  return (
    <>
      <span className="flex shrink-0 items-center -space-x-0.5">
        {tags.map((tag) => (
          <ToneDot
            key={tag.id}
            color={tag.color}
            className="ring-[1.5px] ring-background"
          />
        ))}
      </span>
      <span className="truncate">
        {tags.length === 1 ? first.name : countOf(tags.length, "tags")}
      </span>
    </>
  )
}
