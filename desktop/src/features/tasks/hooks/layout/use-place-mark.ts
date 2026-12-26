import { useEffect, useLayoutEffect, useRef } from "react"
import { useLocation } from "react-router"

import {
  readOpenTaskId,
  readReturnedTaskId,
} from "@/features/navigation/utils/page-paths"
import { MOST_ANIMATED_CHANGES } from "@/features/tasks/constants/task-motion"
import { usePlaceMarkStore } from "@/features/tasks/store/place-mark-store"
import { playPlaceMark } from "@/features/tasks/utils/motion/play-place-mark"

export function usePlaceMark() {
  const { pathname } = useLocation()
  const lastPathname = useRef(pathname)
  const waitingIds = useRef<string[]>([])
  const stops = useRef<(() => void)[]>([])

  useEffect(() => {
    const unsubscribe = usePlaceMarkStore.subscribe(({ taskIds }, last) => {
      if (taskIds === last.taskIds) return
      const previous = stops.current
      const ids = [...new Set([...waitingIds.current, ...taskIds])]
      waitingIds.current = []
      stops.current = []
      if (ids.length <= MOST_ANIMATED_CHANGES) {
        waitingIds.current = ids
        const stop = playPlaceMark(ids, () => {
          waitingIds.current = []
        })
        stops.current = [stop]
      }
      for (const stop of previous) stop()
    })
    return () => {
      unsubscribe()
      for (const stop of stops.current) stop()
    }
  }, [])

  useLayoutEffect(() => {
    const from = lastPathname.current
    if (from === pathname) return
    lastPathname.current = pathname
    const returnedId = readReturnedTaskId(from, pathname)
    if (returnedId !== null) stops.current.push(playPlaceMark([returnedId]))
  }, [pathname])

  useEffect(() => {
    if (readOpenTaskId(pathname) === null) return
    usePlaceMarkStore.getState().takeTurn()
    for (const stop of stops.current) stop()
    stops.current = []
    waitingIds.current = []
  }, [pathname])
}
