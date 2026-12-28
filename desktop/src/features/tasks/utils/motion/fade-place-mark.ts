import {
  PLACE_MARK_FADES_AT,
  PLACE_MARK_ID,
  PLACE_MARK_MS,
} from "@/features/tasks/constants/place-mark"
import { prefersLessMotion } from "@/features/tasks/utils/motion/prefers-less-motion"

export function fadePlaceMark(layer: HTMLElement, playedMs: number): Animation {
  const shown = layer.getAnimations()
  const frames: Keyframe[] = prefersLessMotion()
    ? [{ opacity: 1 }, { opacity: 1 }]
    : [
        { opacity: 1 },
        { opacity: 1, offset: PLACE_MARK_FADES_AT, easing: "ease-in-out" },
        { opacity: 0 },
      ]
  const mark = layer.animate(frames, {
    id: PLACE_MARK_ID,
    duration: PLACE_MARK_MS,
  })
  mark.currentTime = playedMs
  for (const animation of shown) animation.cancel()
  return mark
}
