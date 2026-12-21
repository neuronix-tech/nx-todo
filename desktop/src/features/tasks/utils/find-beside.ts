import type { TaskSpan } from "@/features/tasks/types/task-span"

export function findBeside(
  ids: string[],
  level: number,
  spans: Map<string, TaskSpan>
): string | null {
  let closest: string | null = null
  let closestDistance = Infinity
  for (const id of ids) {
    const span = spans.get(id)
    if (!span) continue
    const distance = Math.max(span.top - level, level - span.bottom, 0)
    if (distance < closestDistance) {
      closest = id
      closestDistance = distance
    }
  }
  return closest
}
