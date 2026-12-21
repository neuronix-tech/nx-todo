import { useTags } from "@/features/tags/queries/use-tags"
import type { Tag } from "@/types/bindings/tags"

export function useTaskTags(tagIds: string[]): Tag[] {
  const { data: tags = [] } = useTags()
  return tags.filter((tag) => tagIds.includes(tag.id))
}
