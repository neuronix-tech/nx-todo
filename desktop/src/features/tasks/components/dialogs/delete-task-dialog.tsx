import { useEffect } from "react"
import { useNavigate } from "react-router"

import { API_KEY_ANCHOR } from "@/features/integrations/constants/api-key-anchor"

import { runItemAction } from "@/features/integrations/services/run-item-action"
import { deleteResource } from "@/features/resources/services/delete-resource"
import { openResource } from "@/features/resources/services/open-resource"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDeleteTasks } from "@/features/tasks/queries/use-delete-tasks"
import { useTasksDeletionCheck } from "@/features/tasks/queries/use-tasks-deletion-check"
import { useDeleteTaskStore } from "@/features/tasks/store/delete-task-store"
import { describeTasks } from "@/features/tasks/utils/describe-tasks"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { useLastPresent } from "@/hooks/dom/use-last-present"
import { countOf } from "@/lib/format/count-of"
import type { Consequence } from "@/store/confirm/confirm-store"
import type { ItemCheck } from "@/types/bindings/integrations"
import type { Task } from "@/types/bindings/tasks"

import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { DeletionItemList } from "@/features/tasks/components/dialogs/deletion-item-list"
import { IconListCheck } from "@tabler/icons-react"

function focusCancel() {
  document
    .querySelector<HTMLElement>(
      "[role=alertdialog] [data-slot=alert-dialog-cancel]"
    )
    ?.focus()
}

function listSubtasks(tasks: Task[]): Consequence[] {
  const subtasks = tasks.flatMap((task) => task.subtasks)
  if (subtasks.length === 0) return []
  return [
    {
      id: "subtasks",
      icon: <IconListCheck className="size-4 shrink-0" />,
      title: countOf(subtasks.length, "subtasks"),
      text: "They will be deleted too.",
    },
  ]
}

export function DeleteTaskDialog() {
  const { request, isQueued, queue, unqueue, close } = useDeleteTaskStore()
  const shown = useLastPresent(request)
  const check = useTasksDeletionCheck(
    request?.tasks.map(({ id }) => id) ?? null
  )
  const lastChecks = useLastPresent(check.data)
  const { mutate: remove } = useDeleteTasks()
  const navigate = useNavigate()
  const {
    mutate: runAction,
    isPending: isRunning,
    variables: running,
  } = useDesktopMutation(runItemAction, { onSuccess: refreshChecks })
  const {
    mutate: unlink,
    isPending: isUnlinking,
    variables: unlinking,
  } = useDesktopMutation(deleteResource, { onSuccess: refreshChecks })
  const { mutate: open } = useDesktopMutation(openResource)
  const busyId = isRunning
    ? (running?.resourceId ?? null)
    : isUnlinking
      ? (unlinking ?? null)
      : null

  const undo = useShortcutLabel("undo")
  const resources = shown?.tasks.flatMap((task) => task.resources) ?? []
  const isChecking = check.isFetching
  const isKnown = check.data !== undefined || check.isError || !request
  const checks: ItemCheck[] = isKnown
    ? (lastChecks ?? []).filter(({ resourceId }) =>
        resources.some(({ id }) => id === resourceId)
      )
    : resources.map(({ id, provider, title }) => ({
        resourceId: id,
        provider,
        title,
        outcome: "unlink",
        text: "Checking...",
        action: null,
        fix: null,
      }))
  const isBlocked = checks.some(({ outcome }) => outcome === "blocked")
  const closesItems = checks.some(({ outcome }) => outcome === "close")

  function deleteNow() {
    if (!request) return
    close()
    request.beforeDelete?.()
    remove(request.tasks)
  }

  function refreshChecks() {
    void check.refetch().then(focusCancel)
  }

  function closeItem({ resourceId, action }: ItemCheck) {
    if (action) runAction({ resourceId, key: action.key, value: "" })
  }

  function fixItem({ resourceId, provider, fix }: ItemCheck) {
    if (fix?.kind === "open") open(resourceId)
    if (fix?.kind === "remove") unlink(resourceId)
    if (fix?.kind === "settings") {
      close()
      void navigate(`/integrations/${provider}#${API_KEY_ANCHOR}`)
    }
  }

  function handleConfirm() {
    if (busyId) return
    if (isChecking || !isKnown) queue()
    else if (!isBlocked) deleteNow()
  }

  useEffect(() => {
    if (!isQueued || isChecking || !isKnown) return
    if (isBlocked || closesItems) unqueue()
    else deleteNow()
  })

  if (!shown) return null

  const isSingle = shown.tasks.length === 1
  const owner = isSingle ? "its" : "their"
  const noun = isSingle ? "task" : "tasks"
  const blocked = isSingle
    ? "nx-todo can't close the item marked in red. Resolve it first, then delete the task."
    : "nx-todo can't close the items marked in red. Resolve them first, then delete the tasks. Until then, no task is deleted."

  const description = !isKnown
    ? `Checking what happens to ${owner} linked items...`
    : check.isError
      ? `nx-todo couldn't check ${owner} linked items. ${check.error.message}`
      : isBlocked
        ? blocked
        : closesItems
          ? `${isSingle ? "Its" : "Their"} items are deleted in their apps too. ${undo} brings back only the ${noun}.`
          : `You can undo this with ${undo}.`

  return (
    <ConfirmDialog
      isOpen={request !== null}
      onOpenChange={close}
      title={
        isSingle
          ? `Delete the task “${describeTasks(shown.tasks)}”?`
          : `Delete ${describeTasks(shown.tasks)}?`
      }
      description={description}
      consequences={listSubtasks(shown.tasks)}
      confirmLabel={closesItems ? "Delete all" : `Delete ${noun}`}
      isPending={isQueued}
      isConfirmDisabled={(isKnown && isBlocked) || busyId !== null}
      onConfirm={handleConfirm}
    >
      {checks.length > 0 && (
        <DeletionItemList
          label={isSingle ? "Its linked items" : "Their linked items"}
          checks={checks}
          runningId={busyId}
          onClose={closeItem}
          onFix={fixItem}
        />
      )}
    </ConfirmDialog>
  )
}
