import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { useReadTasks } from "@/features/tasks/hooks/reading/use-read-tasks"
import { useReviewFinished } from "@/features/tasks/hooks/selection/use-review-finished"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import { usePageView } from "@/features/views/hooks/use-page-view"
import { useViewStore } from "@/features/views/store/view-store"

import {
  IconGitMerge,
  IconEye,
  IconFold,
  IconSelectAll,
  IconSquareCheck,
  IconSquareX,
} from "@tabler/icons-react"

export function useSelectionTransactions(): GlobalTransaction[] {
  const { path } = useTaskListPage()
  const { layout } = usePageView()
  const { readHighlighted } = useReadTasks()
  const review = useReviewFinished()
  const canSelect = useTaskFocusStore((state) => state.canSelect)
  const focusedGroupId = useTaskFocusStore((state) => state.focusedGroupId)
  const hasSelection = useTaskSelectionStore(
    ({ selectedIds }) => selectedIds.size > 0
  )
  const { toggle, selectShown, clear } = useTaskSelectionStore.getState()
  const toggleGroup = useViewStore((state) => state.toggleGroup)
  const highlighted = readHighlighted()
  const groupId = focusedGroupId ?? highlighted?.statusId

  return [
    ...(canSelect
      ? [
          {
            code: "TA21",
            title: "Select all tasks on this page",
            area: "Tasks",
            icon: <IconSelectAll />,
            shortcut: "selectAll" as const,
            run: selectShown,
          },
        ]
      : []),
    ...(canSelect && highlighted
      ? [
          {
            code: "TA20",
            title: "Select or deselect the task",
            area: "Tasks",
            icon: <IconSquareCheck />,
            shortcut: "selectTask" as const,
            run: () => toggle(highlighted.id),
          },
        ]
      : []),
    ...(canSelect && layout !== "board" && groupId
      ? [
          {
            code: "VI60",
            title: "Collapse or expand the group",
            area: "Views",
            keywords: "fold hide show status",
            icon: <IconFold />,
            run: () => toggleGroup(path, groupId),
          },
        ]
      : []),
    ...(hasSelection
      ? [
          {
            code: "TA22",
            title: "Clear the selection",
            area: "Tasks",
            icon: <IconSquareX />,
            run: clear,
          },
        ]
      : []),
    ...(highlighted
      ? [
          {
            code: "TA23",
            title: "Quick view",
            area: "Tasks",
            keywords: "peek preview look",
            icon: <IconEye />,
            shortcut: "quickView" as const,
            run: useQuickViewStore.getState().toggle,
          },
        ]
      : []),
    {
      code: "TA24",
      title: "Review merged tasks with a deleted worktree",
      area: "Tasks",
      keywords: "finished done clean",
      icon: <IconGitMerge />,
      run: review,
    },
  ]
}
