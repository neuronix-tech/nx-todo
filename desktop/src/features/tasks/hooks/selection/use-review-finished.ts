import { useNavigate } from "react-router"

import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"

const FINISHED_PATH = "/work/finished"

export function useReviewFinished() {
  const navigate = useNavigate()

  return () => {
    const { pathname } = window.location
    if (pathname === FINISHED_PATH) {
      useTaskSelectionStore.getState().selectShown()
      return
    }
    if (pathname.startsWith(`${FINISHED_PATH}/`)) {
      useTaskSelectionStore.getState().selectShown()
    } else {
      useTaskSelectionStore.getState().selectNextList()
    }
    void navigate(FINISHED_PATH)
  }
}
