import { MOTION_ID } from "@/features/tasks/constants/task-motion"

export interface Shift {
  x: number
  y: number
}

const NO_SHIFT: Shift = { x: 0, y: 0 }

function motionsOf(element: HTMLElement): Animation[] {
  return element.getAnimations().filter(({ id }) => id === MOTION_ID)
}

export function motionShift(element: HTMLElement): Shift {
  if (motionsOf(element).length === 0) return NO_SHIFT
  const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform)
  return { x: matrix.m41, y: matrix.m42 }
}

export function stopMotion(element: HTMLElement) {
  for (const motion of motionsOf(element)) motion.cancel()
}
