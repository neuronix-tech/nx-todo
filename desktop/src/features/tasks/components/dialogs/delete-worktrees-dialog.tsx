import { useEffect, useRef, useState } from "react"

import { openResource } from "@/features/resources/services/open-resource"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useCalmMoment } from "@/features/tasks/hooks/reading/use-calm-moment"
import { useWindowFocus } from "@/features/tasks/hooks/reading/use-window-focus"
import { useDeleteWorktrees } from "@/features/tasks/queries/use-delete-worktrees"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useWorktreesCheck } from "@/features/tasks/queries/use-worktrees-check"
import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"
import { wasJustShown } from "@/features/tasks/utils/was-just-shown"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { ItemCheck } from "@/types/bindings/integrations"

import { errorToast } from "@/components/feedback/form-toast"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { DeletionItemList } from "@/features/tasks/components/dialogs/deletion-item-list"

export function DeleteWorktreesDialog() {
  const { taskIds, alarmTaskIds, shownAt, firstResourceIds, show, close } =
    useDeleteWorktreesStore()
  const isOpen = shownAt !== null
  const isCalm = useCalmMoment(taskIds.length > 0 && !isOpen)
  const canCheck = isCalm || isOpen
  const { data, error, isFetching, isFetched, refetch } = useWorktreesCheck(
    taskIds,
    canCheck
  )
  const checks = useLastPresent(isOpen ? data : null) ?? []
  const finishedBy = taskIds.some((id) => alarmTaskIds.includes(id))
    ? "alarm"
    : "person"
  const lastFinishedBy = useLastPresent(isOpen ? finishedBy : null)
  const { data: tasks = [] } = useTasks()
  const { mutate: deleteAll } = useDeleteWorktrees()
  const { mutate: open } = useDesktopMutation(openResource)
  const { mutate: deleteOne } = useDeleteWorktrees()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const changedAt = useRef<number | null>(null)
  useWindowFocus(isOpen, () => void refetch())
  const undo = useShortcutLabel("undo")

  useEffect(() => {
    changedAt.current = Date.now()
  }, [data])

  useEffect(() => {
    if (taskIds.length === 0 || !canCheck || isFetching || !isFetched) return
    if (error && !isOpen) {
      errorToast("The worktrees could not be checked.", error.message)
    }
    if (!data?.length) close()
    else if (!isOpen) {
      show(
        data
          .filter(({ action }) => action === null)
          .map(({ resourceId }) => resourceId)
      )
    }
  }, [
    taskIds,
    canCheck,
    isFetching,
    isFetched,
    data,
    error,
    isOpen,
    show,
    close,
  ])

  function ownerOf({ resourceId }: ItemCheck) {
    return tasks.find(({ resources }) =>
      resources.some(({ id }) => id === resourceId)
    )
  }

  function otherNameOf(check: ItemCheck) {
    const name = ownerOf(check)?.title
    return name && name !== check.title ? name : null
  }

  function isFirst({ resourceId }: ItemCheck) {
    return firstResourceIds.includes(resourceId)
  }

  function keep() {
    if (!wasJustShown(shownAt)) close()
  }

  function canDelete() {
    return (
      deletingId === null &&
      !wasJustShown(shownAt) &&
      !wasJustShown(changedAt.current)
    )
  }

  function deleteNow() {
    if (!canDelete() || closable.length === 0) return
    deleteAll({
      taskIds,
      resourceIds: closable.map(({ resourceId }) => resourceId),
    })
    close()
  }

  function closeItem({ resourceId, action }: ItemCheck) {
    if (!canDelete() || !action) return
    setDeletingId(resourceId)
    deleteOne(
      { taskIds, resourceIds: [resourceId] },
      { onSettled: () => void refetch().finally(() => setDeletingId(null)) }
    )
  }

  if (checks.length === 0) return null

  const closable = checks.filter(({ action }) => action !== null)
  const blocked = checks.filter(({ action }) => action === null)
  const asked = closable.length > 0 ? closable : blocked
  const askedTasks = new Set(asked.map(ownerOf))
  const [firstTask] = askedTasks
  const isSingleTask = new Set(checks.map(ownerOf)).size === 1
  const worktrees =
    asked.length === 1
      ? "the worktree"
      : askedTasks.size === 1
        ? `the ${asked.length} worktrees`
        : "the worktrees"
  const blockedText =
    blocked.length === 1
      ? "The one marked in red stays."
      : `The ${blocked.length} marked in red stay.`
  const description = [
    isSingleTask ? "The task is done." : "The tasks are done.",
    closable.length === 0 &&
      "Resolve what is marked in red to delete it, or keep it.",
    closable.length > 0 && blocked.length > 0 && blockedText,
    closable.length > 0 &&
      (lastFinishedBy === "alarm"
        ? "A deleted worktree can't be brought back."
        : `${undo} undoes the move, but doesn't bring back a deleted worktree.`),
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onOpenChange={keep}
      title={
        askedTasks.size === 1 && firstTask
          ? `Delete ${worktrees} of “${firstTask.title}”?`
          : `Delete ${worktrees} of ${askedTasks.size} tasks?`
      }
      description={description}
      cancelLabel="Keep"
      confirmLabel={
        closable.length > 1 ? "Delete worktrees" : "Delete worktree"
      }
      isConfirmDisabled={closable.length === 0 || deletingId !== null}
      onConfirm={deleteNow}
    >
      <DeletionItemList
        label="Worktrees"
        checks={
          checks.length === 1
            ? checks.map((check) => ({ ...check, action: null }))
            : [
                ...checks.filter(isFirst),
                ...checks.filter((check) => !isFirst(check)),
              ]
        }
        runningId={deletingId}
        ownerOf={isSingleTask ? undefined : otherNameOf}
        onClose={closeItem}
        onFix={({ resourceId }) => open(resourceId)}
      />
    </ConfirmDialog>
  )
}
