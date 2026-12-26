import {
  PLACE_MARK_ID,
  PLACE_MARK_MS,
} from "@/features/tasks/constants/place-mark"
import { fadePlaceMark } from "@/features/tasks/utils/motion/fade-place-mark"
import { hasOpenOverlay } from "@/lib/keyboard/has-open-overlay"

interface PlayedMark {
  layer: HTMLElement
  animation: Animation
}

export function playPlaceMark(
  taskIds: string[],
  onStart?: () => void
): () => void {
  const marks = new Map<string, PlayedMark>()
  let startedAt: number | null = null
  let frame = 0

  function show(taskId: string, playedMs: number) {
    const layer = document.querySelector<HTMLElement>(
      `[data-task-id="${taskId}"] [data-slot=${PLACE_MARK_ID}]`
    )
    const played = marks.get(taskId)
    if (!layer || played?.layer === layer) return
    played?.animation.cancel()
    marks.set(taskId, { layer, animation: fadePlaceMark(layer, playedMs) })
  }

  function follow() {
    if (startedAt === null) {
      if (hasOpenOverlay()) {
        frame = requestAnimationFrame(follow)
        return
      }
      startedAt = performance.now()
      onStart?.()
    }
    const playedMs = performance.now() - startedAt
    if (playedMs >= PLACE_MARK_MS) return
    for (const taskId of taskIds) show(taskId, playedMs)
    frame = requestAnimationFrame(follow)
  }

  follow()
  return () => {
    cancelAnimationFrame(frame)
    for (const { animation } of marks.values()) animation.cancel()
  }
}
