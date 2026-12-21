import { readTaskId } from "@/features/tasks/utils/read-task-id"

interface Point {
  x: number
  y: number
}

interface PointedPlace {
  statusId: string
  isOverHeader: boolean
  pointed: { taskId: string; isAfter: boolean } | null
}

function isAfterMiddle(element: Element, { x, y }: Point): boolean {
  const { left, top, width, height } = element.getBoundingClientRect()
  return element.closest("[data-grid]")
    ? x > left + width / 2
    : y > top + height / 2
}

export function readPointed(point: Point): PointedPlace | null {
  const elements = document.elementsFromPoint(point.x, point.y)
  const group = elements
    .map((element) => element.closest<HTMLElement>("[data-status-id]"))
    .find((element) => element !== null)
  const statusId = group?.dataset.statusId
  if (!statusId) return null
  const row = elements
    .map((element) => element.closest("[data-task-id]"))
    .find((element) => element !== null && group.contains(element))
  const taskId = readTaskId(row ?? null)
  return {
    statusId,
    isOverHeader: elements.some(
      (element) => element.closest("header") !== null
    ),
    pointed:
      row && taskId ? { taskId, isAfter: isAfterMiddle(row, point) } : null,
  }
}
