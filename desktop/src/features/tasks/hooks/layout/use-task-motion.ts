import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { MOST_ANIMATED_CHANGES } from "@/features/tasks/constants/task-motion"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import type { TaskPlace } from "@/features/tasks/types/task-place"
import { animatePlaces } from "@/features/tasks/utils/motion/animate-places"
import { prefersLessMotion } from "@/features/tasks/utils/motion/prefers-less-motion"
import { readPlaces } from "@/features/tasks/utils/motion/read-places"

function idsOf(groups: TaskGroup[]): Set<string> {
  return new Set(groups.flatMap(({ tasks }) => tasks.map(({ id }) => id)))
}

function missingFrom(ids: Set<string>, others: Set<string>): Set<string> {
  return new Set([...ids].filter((id) => !others.has(id)))
}

export function useTaskMotion(groups: TaskGroup[]) {
  const [container, setContainer] = useState<HTMLElement | null>(null)
  const places = useRef(new Map<string, TaskPlace>())
  const shownIds = useRef<Set<string> | null>(null)

  useEffect(() => {
    if (!container) return
    let frame = 0
    function refresh() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (container) places.current = readPlaces(container)
      })
    }
    const observer = new ResizeObserver(refresh)
    observer.observe(container)
    container.addEventListener("scroll", refresh, {
      capture: true,
      passive: true,
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener("scroll", refresh, { capture: true })
    }
  }, [container])

  useLayoutEffect(() => {
    if (!container) return
    const ids = idsOf(groups)
    const previousIds = shownIds.current
    shownIds.current = ids
    const addedIds = previousIds
      ? missingFrom(ids, previousIds)
      : new Set<string>()
    const removedIds = previousIds
      ? missingFrom(previousIds, ids)
      : new Set<string>()
    const isCalm =
      previousIds !== null &&
      container.closest("[inert]") === null &&
      addedIds.size + removedIds.size <= MOST_ANIMATED_CHANGES &&
      !prefersLessMotion()
    places.current = isCalm
      ? animatePlaces({
          container,
          before: places.current,
          addedIds,
          removedIds,
        })
      : readPlaces(container)
  }, [container, groups])

  return setContainer
}
