import type { TaskPlace } from "@/features/tasks/types/task-place"
import { motionShift } from "@/features/tasks/utils/motion/motion-shift"

export function taskElements(container: HTMLElement): HTMLElement[] {
  return [
    ...container.querySelectorAll<HTMLElement>(
      "[data-task-id], [data-motion-key]"
    ),
  ]
}

export function readPlaces(container: HTMLElement): Map<string, TaskPlace> {
  const places = new Map<string, TaskPlace>()
  for (const element of taskElements(container)) {
    const id = element.dataset.taskId ?? element.dataset.motionKey
    if (!id) continue
    const shift = motionShift(element)
    const { left, top, width, height } = element.getBoundingClientRect()
    places.set(id, {
      element,
      parent: element.parentElement,
      left: left - shift.x,
      top: top - shift.y,
      width,
      height,
    })
  }
  return places
}
