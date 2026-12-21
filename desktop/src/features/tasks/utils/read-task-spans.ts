import type { TaskSpan } from "@/features/tasks/types/task-span"

export function readTaskSpans(): Map<string, TaskSpan> {
  const spans = new Map<string, TaskSpan>()
  const elements = document.querySelectorAll<HTMLElement>("[data-task-id]")
  for (const element of elements) {
    const id = element.dataset.taskId
    if (!id || spans.has(id) || element.closest("[inert]")) continue
    const { top, bottom } = element.getBoundingClientRect()
    spans.set(id, { top, bottom })
  }
  return spans
}
