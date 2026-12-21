import type { Tag } from "@/types/bindings/tags"

import { TagBadge } from "@/features/tags/components/badges/tag-badge"

export function TagList({ tags }: { tags: Tag[] }) {
  if (tags.length === 0) return null

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1 overflow-hidden">
      {tags.map((tag) => (
        <TagBadge key={tag.id} tag={tag} />
      ))}
    </div>
  )
}
