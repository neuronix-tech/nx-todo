import {
  ENTER_SHIFT_PX,
  FARTHEST_SLIDE_PX,
  LEAVE_MS,
  MOST_ANIMATED_CHANGES,
  MOTION_EASING,
  MOTION_ID,
  MOTION_MS,
} from "@/features/tasks/constants/task-motion"
import type { TaskPlace } from "@/features/tasks/types/task-place"
import {
  motionShift,
  stopMotion,
  type Shift,
} from "@/features/tasks/utils/motion/motion-shift"
import {
  readPlaces,
  taskElements,
} from "@/features/tasks/utils/motion/read-places"

const TIMING: KeyframeAnimationOptions = {
  id: MOTION_ID,
  duration: MOTION_MS,
  easing: MOTION_EASING,
}

const NO_SHIFT: Shift = { x: 0, y: 0 }

interface PlaceChange {
  container: HTMLElement
  before: Map<string, TaskPlace>
  addedIds: Set<string>
  removedIds: Set<string>
}

function slide(element: HTMLElement, x: number, y: number) {
  if (Math.abs(x) < 1 && Math.abs(y) < 1) return
  element.animate(
    [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
    TIMING
  )
}

function enter(element: HTMLElement) {
  element.animate(
    [
      { opacity: 0, transform: `translateY(-${ENTER_SHIFT_PX}px)` },
      { opacity: 1, transform: "none" },
    ],
    TIMING
  )
}

function leave({ element, parent, left, top, width, height }: TaskPlace) {
  if (element.isConnected || !parent?.isConnected) return
  element.removeAttribute("data-task-id")
  element.removeAttribute("data-motion-key")
  element.setAttribute("aria-hidden", "true")
  element.inert = true
  Object.assign(element.style, {
    position: "fixed",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    margin: "0",
    pointerEvents: "none",
  })
  parent.prepend(element)
  const motion = element.animate(
    [{ opacity: 1 }, { opacity: 0, transform: "scale(0.98)" }],
    { ...TIMING, duration: LEAVE_MS, fill: "forwards" }
  )
  const remove = () => element.remove()
  motion.onfinish = remove
  motion.oncancel = remove
}

export function animatePlaces({
  container,
  before,
  addedIds,
  removedIds,
}: PlaceChange): Map<string, TaskPlace> {
  const shifts = new Map<HTMLElement, Shift>()
  for (const element of taskElements(container)) {
    shifts.set(element, motionShift(element))
    stopMotion(element)
  }
  const after = readPlaces(container)
  const slides: (() => void)[] = []
  const jumps: (() => void)[] = []
  for (const [id, place] of after) {
    const previous = before.get(id)
    if (previous) {
      const shift =
        previous.element === place.element
          ? (shifts.get(place.element) ?? NO_SHIFT)
          : NO_SHIFT
      const x = previous.left + shift.x - place.left
      const y = previous.top + shift.y - place.top
      if (Math.abs(x) < place.width / 2 && Math.abs(y) < FARTHEST_SLIDE_PX) {
        slides.push(() => slide(place.element, x, y))
      } else {
        jumps.push(() => {
          leave(previous)
          enter(place.element)
        })
      }
    } else if (addedIds.has(id)) {
      jumps.push(() => enter(place.element))
    }
  }
  for (const id of removedIds) {
    const previous = before.get(id)
    if (previous) jumps.push(() => leave(previous))
  }
  if (jumps.length <= MOST_ANIMATED_CHANGES) {
    for (const run of [...slides, ...jumps]) run()
  }
  return after
}
