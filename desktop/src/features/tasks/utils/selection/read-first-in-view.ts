import { readTaskId } from "@/features/tasks/utils/read-task-id"

function isInView(element: Element): boolean {
  const { left, top, width, height } = element.getBoundingClientRect()
  const shown = document.elementFromPoint(left + width / 2, top + height / 2)
  return element.contains(shown)
}

export function readFirstInView(): string | null {
  const elements = [...document.querySelectorAll("[data-task-id]")]
  return readTaskId(elements.find(isInView) ?? null)
}
