import { useFittingCount } from "@/hooks/dom/use-fitting-count"
import { cn } from "@/lib/utils"
import type { Tag } from "@/types/bindings/tags"

import { Hint } from "@/components/feedback/hint"
import { TagBadge } from "@/features/tags/components/badges/tag-badge"

const GAP = 4
const MORE_WIDTH = 28

interface TagLineProps {
  tags: Tag[]
  className?: string
}

export function TagLine({ tags, className }: TagLineProps) {
  const { ref, count } = useFittingCount<HTMLDivElement>({
    contentKey: tags.map(({ id, name }) => `${id} ${name}`).join("\n"),
    gap: GAP,
    moreWidth: MORE_WIDTH,
  })
  const hidden = tags.slice(count)

  if (tags.length === 0) return null

  return (
    <div
      ref={ref}
      className={cn(
        "flex h-5 min-w-0 flex-wrap items-center gap-1 overflow-hidden",
        className
      )}
    >
      {tags.map((tag, index) => (
        <span
          key={tag.id}
          data-fit-item
          className={cn(
            "flex shrink-0",
            hidden.length > 0 ? "max-w-[calc(100%-2rem)]" : "max-w-full",
            index >= count && "invisible order-3"
          )}
        >
          <TagBadge tag={tag} />
        </span>
      ))}
      {hidden.length > 0 && (
        <>
          <Hint label={hidden.map(({ name }) => name).join(", ")}>
            <span className="order-1 w-7 shrink-0 text-center text-[0.6875rem] text-muted-foreground tabular-nums">
              +{hidden.length}
            </span>
          </Hint>
          <span className="order-2 -ml-9 shrink-0 basis-full" />
        </>
      )}
    </div>
  )
}
