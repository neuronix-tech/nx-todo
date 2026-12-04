import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { Tag } from "@/types/bindings/tags"

import { Badge } from "@/components/ui/badge"

export function TagBadge({ tag }: { tag: Tag }) {
  return (
    <Badge
      variant="secondary"
      className={cn("max-w-full px-1.5", toneClasses(tag.color).badge)}
    >
      <span className="truncate">#{tag.name}</span>
    </Badge>
  )
}
