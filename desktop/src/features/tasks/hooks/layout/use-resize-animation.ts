import { useCallback, useLayoutEffect, useRef } from "react"

const ANIMATION_ID = "resize-form"
const DURATION_MS = 220
const EASING = "cubic-bezier(0.2, 0, 0, 1)"

interface Box {
  top: number
  width: number
  height: number
}

function boxOf(element: HTMLElement): Box {
  return {
    top: element.offsetTop,
    width: element.offsetWidth,
    height: element.offsetHeight,
  }
}

function frame({ top, width, height }: Box): Keyframe {
  return {
    top: `${top}px`,
    width: `${width}px`,
    maxWidth: `${width}px`,
    height: `${height}px`,
  }
}

function prefersLessMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function useResizeAnimation(size: unknown) {
  const target = useRef<HTMLElement | null>(null)
  const last = useRef<Box | null>(null)
  const lastSize = useRef(size)

  const ref = useCallback((element: HTMLElement | null) => {
    target.current = element
    if (!element) return
    last.current = boxOf(element)
    const observer = new ResizeObserver(() => {
      last.current = boxOf(element)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      target.current = null
      last.current = null
    }
  }, [])

  useLayoutEffect(() => {
    if (lastSize.current === size) return
    lastSize.current = size
    const element = target.current
    if (!element || prefersLessMotion()) return
    const running = element
      .getAnimations()
      .filter((animation) => animation.id === ANIMATION_ID)
    const from = running.length > 0 ? boxOf(element) : last.current
    for (const animation of running) animation.cancel()
    if (!from) return
    const to = boxOf(element)
    element.animate([frame(from), frame(to)], {
      id: ANIMATION_ID,
      duration: DURATION_MS,
      easing: EASING,
    })
    last.current = to
  }, [size])

  return ref
}
