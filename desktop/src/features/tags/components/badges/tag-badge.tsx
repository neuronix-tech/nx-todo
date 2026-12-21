import type { Tag } from "@/types/bindings/tags"

import { ToneDot } from "@/components/data-display/tone-dot"
import { TruncatedText } from "@/components/data-display/truncated-text"

export function TagBadge({ tag }: { tag: Tag }) {
  return (
    <span className="inline-flex h-5 max-w-full min-w-9 shrink items-center gap-1.5 rounded-full border bg-background px-2 text-[0.6875rem] text-foreground/80">
      <ToneDot color={tag.color} />
      <TruncatedText text={tag.name} />
    </span>
  )
}
