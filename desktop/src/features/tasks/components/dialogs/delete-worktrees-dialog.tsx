import { useEffect } from "react"

import { runItemAction } from "@/features/integrations/services/run-item-action"
import { openResource } from "@/features/resources/services/open-resource"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDeleteWorktrees } from "@/features/tasks/queries/use-delete-worktrees"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useWorktreesCheck } from "@/features/tasks/queries/use-worktrees-check"
import { useDeleteWorktreesStore } from "@/features/tasks/store/delete-worktrees-store"
import { wasJustShown } from "@/features/tasks/utils/was-just-shown"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useCalmMoment } from "@/hooks/dom/use-calm-moment"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import type { ItemCheck } from "@/types/bindings/integrations"

import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { DeletionItemList } from "@/features/tasks/components/dialogs/deletion-item-list"

export function DeleteWorktreesDialog() {
  const { taskIds, shownAt, show, close } = useDeleteWorktreesStore()
  const isOpen = shownAt !== null
  const isCalm = useCalmMoment(taskIds.length > 0 && !isOpen)
  const canCheck = isCalm || isOpen
  const { data, isFetching, isFetched, refetch } = useWorktreesCheck(
    taskIds,
    canCheck
  )
  const checks = useLastPresent(isOpen ? data : null) ?? []
  const { data: tasks = [] } = useTasks()
  const { mutate: deleteAll } = useDeleteWorktrees()
  const { mutate: open } = useDesktopMutation(openResource)
  const {
    mutate: runAction,
    isPending: isRunning,
    variables: running,
  } = useDesktopMutation(runItemAction, { onSuccess: () => void refetch() })
  const undo = useShortcutLabel("undo")

  useEffect(() => {
    if (taskIds.length === 0 || !canCheck || isFetching || !isFetched) return
    if (!data?.length) close()
    else if (!isOpen) show()
  }, [taskIds, canCheck, isFetching, isFetched, data, isOpen, show, close])

  function ownerOf({ resourceId }: ItemCheck) {
    return tasks.find(({ resources }) =>
      resources.some(({ id }) => id === resourceId)
    )
  }

  function otherNameOf(check: ItemCheck) {
    const name = ownerOf(check)?.title
    return name && name !== check.title ? name : null
  }

  function keep() {
    if (!wasJustShown(shownAt)) close()
  }

  function deleteNow() {
    if (wasJustShown(shownAt) || isRunning || closable.length === 0) return
    deleteAll({
      taskIds,
      resourceIds: closable.map(({ resourceId }) => resourceId),
    })
    close()
  }

  function closeItem({ resourceId, action }: ItemCheck) {
    if (wasJustShown(shownAt) || !action) return
    runAction({ resourceId, key: action.key, value: "" })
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
      `${undo} undoes the move, but doesn't bring back a deleted worktree.`,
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
      isConfirmDisabled={closable.length === 0 || isRunning}
      onConfirm={deleteNow}
    >
      <DeletionItemList
        label="Worktrees"
        checks={
          checks.length === 1
            ? checks.map((check) => ({ ...check, action: null }))
            : [...blocked, ...closable]
        }
        runningId={isRunning ? (running?.resourceId ?? null) : null}
        ownerOf={isSingleTask ? undefined : otherNameOf}
        onClose={closeItem}
        onFix={({ resourceId }) => open(resourceId)}
      />
    </ConfirmDialog>
  )
}
