import { useLayoutEffect } from "react"

import { useScrollStore, type ScrollPlace } from "@/store/scroll/scroll-store"

const RESTORE_MS = 1000
const START: ScrollPlace = { top: 0, left: 0 }

function isAt(element: HTMLElement, place: ScrollPlace): boolean {
  return (
    Math.abs(element.scrollTop - place.top) < 1 &&
    Math.abs(element.scrollLeft - place.left) < 1
  )
}

export function useRememberedScroll(element: HTMLElement | null, key: string) {
  useLayoutEffect(() => {
    if (!element) return
    const { places, keep } = useScrollStore.getState()
    let pending: ScrollPlace | null = places[key] ?? START
    const giveUpAt = performance.now() + RESTORE_MS
    let frame = 0

    function restore() {
      if (!element || !pending) return
      element.scrollTop = pending.top
      element.scrollLeft = pending.left
      if (isAt(element, pending) || performance.now() > giveUpAt) {
        pending = null
        return
      }
      frame = requestAnimationFrame(restore)
    }

    function save() {
      if (!element || pending) return
      keep(key, { top: element.scrollTop, left: element.scrollLeft })
    }

    function handleInput() {
      if (pending) pending = null
      else save()
    }

    restore()
    element.addEventListener("scroll", save, { passive: true })
    element.addEventListener("wheel", handleInput, { passive: true })
    window.addEventListener("pointerdown", handleInput, true)
    window.addEventListener("keydown", handleInput, true)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener("scroll", save)
      element.removeEventListener("wheel", handleInput)
      window.removeEventListener("pointerdown", handleInput, true)
      window.removeEventListener("keydown", handleInput, true)
    }
  }, [element, key])
}
