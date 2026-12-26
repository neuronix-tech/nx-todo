import { useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { useReadTasks } from "@/features/tasks/hooks/reading/use-read-tasks"
import { useTaskActions } from "@/features/tasks/hooks/actions/use-task-actions"
import { useQuickViewStore } from "@/features/tasks/store/quick-view-store"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import { useTaskSelectionStore } from "@/features/tasks/store/task-selection-store"
import { findBeside } from "@/features/tasks/utils/find-beside"
import { findNeighbor, readRowStep } from "@/features/tasks/utils/find-neighbor"
import { readTaskSpans } from "@/features/tasks/utils/read-task-spans"
import {
  findStop,
  findTaskBeyond,
} from "@/features/tasks/utils/selection/find-stop"
import { readFirstInView } from "@/features/tasks/utils/selection/read-first-in-view"
import { suggestChange } from "@/features/tasks/utils/suggest-change"
import { useViewStore } from "@/features/views/store/view-store"
import type { Status } from "@/types/bindings/workflow"

type Actions = Partial<Record<ShortcutAction, () => void>>

export function useTaskShortcuts() {
  const queryClient = useQueryClient()
  const { readTargets, readSelected, readHighlighted } = useReadTasks()
  const run = useTaskActions()
  const { path } = useTaskListPage()
  const toggleGroup = useViewStore((state) => state.toggleGroup)
  const kept = useRef<{ taskId: string; level: number } | null>(null)

  function pickBeside(fromId: string | null, target: string[]) {
    if (fromId === null) return null
    const spans = readTaskSpans()
    const from = spans.get(fromId)
    const level =
      kept.current?.taskId === fromId
        ? kept.current.level
        : from && (from.top + from.bottom) / 2
    if (level === undefined) return null
    const picked = findBeside(target, level, spans)
    kept.current = picked === null ? null : { taskId: picked, level }
    return picked
  }

  function selectBeyondHeader(groupId: string, rowStep: number) {
    const { groups, focusFromKeyboard } = useTaskFocusStore.getState()
    const { selectedIds, step } = useTaskSelectionStore.getState()
    const next = findTaskBeyond(groups, groupId, rowStep)
    if (next === null) return
    focusFromKeyboard(selectedIds.has(next) ? next : step(next, next))
  }

  function moveHighlight(key: string, isSelecting: boolean) {
    const {
      columns,
      groups,
      focusedTaskId: keptTaskId,
      focusedGroupId,
      canSelect,
      focusFromKeyboard,
      focusStop,
    } = useTaskFocusStore.getState()
    const rowStep = readRowStep(key)
    if (groups.length > 0 && rowStep === 0) return
    const focusedTaskId =
      columns.flat().find((taskId) => taskId === keptTaskId) ?? null
    const hasHighlight = focusedTaskId !== null || focusedGroupId !== null
    const start = hasHighlight ? null : readFirstInView()
    if (start !== null) {
      const { step } = useTaskSelectionStore.getState()
      focusFromKeyboard(isSelecting && canSelect ? step(start, start) : start)
      return
    }
    if (groups.length > 0 && !isSelecting) {
      focusStop(findStop(groups, { focusedTaskId, focusedGroupId }, rowStep))
      return
    }
    if (focusedGroupId !== null) {
      selectBeyondHeader(focusedGroupId, rowStep)
      return
    }
    const next = findNeighbor(columns, focusedTaskId, key, (target) =>
      pickBeside(focusedTaskId, target)
    )
    if (isSelecting && canSelect && next) {
      const { step } = useTaskSelectionStore.getState()
      focusFromKeyboard(step(focusedTaskId ?? next, next))
      return
    }
    focusFromKeyboard(next)
  }

  function readListActions(): Actions {
    const { canSelect, focusedGroupId } = useTaskFocusStore.getState()
    if (focusedGroupId !== null) {
      const toggleFocused = () => toggleGroup(path, focusedGroupId)
      return {
        selectAll: useTaskSelectionStore.getState().toggleShown,
        selectTask: toggleFocused,
        quickView: toggleFocused,
        openTask: toggleFocused,
      }
    }
    const { toggle, toggleShown } = useTaskSelectionStore.getState()
    const highlighted = readHighlighted()
    return {
      ...(canSelect && {
        selectAll: toggleShown,
        selectTask: () => highlighted && toggle(highlighted.id),
      }),
      ...(highlighted && { quickView: useQuickViewStore.getState().toggle }),
    }
  }

  function readOpenFirst(): () => void {
    const selected = readSelected()
    const statuses = queryClient.getQueryData<Status[]>(["statuses"]) ?? []
    const isFinishing =
      selected.length > 0 && suggestChange(selected, statuses) === "markDone"
    return isFinishing
      ? () => run.moveToCategory(selected, "markDone")
      : () => run.openFirstItem(readTargets())
  }

  function readTaskActions(): Actions {
    const tasks = readTargets()
    const highlighted = readHighlighted()
    const open = highlighted && { openTask: () => run.open(highlighted) }
    if (tasks.length === 0) return { ...open }
    return {
      ...open,
      openFirstLink: readOpenFirst(),
      openLinks: () => run.openAllItems(tasks),
      setStatus: () => run.edit(tasks, "status"),
      setPriority: () => run.edit(tasks, "priority"),
      setTags: () => run.edit(tasks, "tags"),
      setProject: () => run.edit(tasks, "project"),
      setDueDate: () => run.edit(tasks, "dueDate"),
      setBlockers: () => run.edit(tasks, "blockers"),
      setAlarm: () => run.edit(tasks, "alarm"),
      mergeTask: () => run.edit(tasks, "merge"),
      attachLink: () => run.attach(tasks),
      scheduleTask: () => run.openSchedule(tasks),
      deleteTask: () => run.remove(tasks),
      moveUp: () => run.moveInOrder(tasks, "up"),
      moveDown: () => run.moveInOrder(tasks, "down"),
      moveToTop: () => run.moveInOrder(tasks, "top"),
      moveToBottom: () => run.moveInOrder(tasks, "bottom"),
    }
  }

  return { readListActions, readTaskActions, moveHighlight }
}
