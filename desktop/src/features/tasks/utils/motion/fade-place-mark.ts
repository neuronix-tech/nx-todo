import {
  PLACE_MARK_FADES_AT,
  PLACE_MARK_FULL_AT,
  PLACE_MARK_ID,
  PLACE_MARK_MS,
} from "@/features/tasks/constants/place-mark"
import { prefersLessMotion } from "@/features/tasks/utils/motion/prefers-less-motion"

export function fadePlaceMark(layer: HTMLElement, playedMs: number): Animation {
  const shown = layer.getAnimations()
  const frames: Keyframe[] = prefersLessMotion()
    ? [{ opacity: 1 }, { opacity: 1 }]
    : [
        { opacity: 0 },
        { opacity: 1, offset: PLACE_MARK_FULL_AT },
        { opacity: 1, offset: PLACE_MARK_FADES_AT, easing: "ease-in-out" },
        { opacity: 0 },
      ]
  const mark = layer.animate(frames, {
    id: PLACE_MARK_ID,
    duration: PLACE_MARK_MS,
  })
  const start = shown.length > 0 ? PLACE_MARK_FULL_AT * PLACE_MARK_MS : 0
  mark.currentTime = Math.max(start, playedMs)
  for (const animation of shown) animation.cancel()
  return mark
}
