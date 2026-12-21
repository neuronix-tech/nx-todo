import { useLocation } from "react-router"

import { readOpenTaskId } from "@/features/navigation/utils/page-paths"
import { useTask } from "@/features/tasks/hooks/reading/use-task"

export function useOpenedTask() {
  return useTask(readOpenTaskId(useLocation().pathname))
}
