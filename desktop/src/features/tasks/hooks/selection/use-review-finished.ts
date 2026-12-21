import { useNavigate } from "react-router"

import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"

const FINISHED_PATH = "/work/finished"

export function useReviewFinished() {
  const navigate = useNavigate()

  return () => {
    if (window.location.pathname === FINISHED_PATH) {
      useTaskSelectionStore.getState().selectShown()
      return
    }
    useTaskSelectionStore.getState().selectNextList()
    void navigate(FINISHED_PATH)
  }
}
