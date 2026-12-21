import { cn } from "@/lib/utils"
import type { Tag } from "@/types/bindings/tags"

import { TagBadge } from "@/features/tags/components/badges/tag-badge"

interface TagListProps {
  tags: Tag[]
  className?: string
}

export function TagList({ tags, className }: TagListProps) {
  if (tags.length === 0) return null

  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-1 overflow-hidden",
        className
      )}
    >
      {tags.map((tag) => (
        <TagBadge key={tag.id} tag={tag} />
      ))}
    </div>
  )
}
