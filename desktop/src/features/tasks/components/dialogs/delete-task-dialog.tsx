import { useEffect } from "react"
import { useNavigate } from "react-router"

import { API_KEY_ANCHOR } from "@/features/integrations/constants/api-key-anchor"

import { runItemAction } from "@/features/integrations/services/run-item-action"
import { deleteResource } from "@/features/resources/services/delete-resource"
import { openResource } from "@/features/resources/services/open-resource"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { useTaskDeletionCheck } from "@/features/tasks/queries/use-task-deletion-check"
import { useDeleteTaskStore } from "@/features/tasks/store/delete-task-store"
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

function listSubtasks({ subtasks }: Task): Consequence[] {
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
  const check = useTaskDeletionCheck(request?.task.id ?? null)
  const lastChecks = useLastPresent(check.data)
  const { mutate: remove } = useDeleteTask()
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
  const resources = shown?.task.resources ?? []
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
    remove(request.task)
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

  const description = !isKnown
    ? "Checking what happens to its linked items..."
    : check.isError
      ? `nx-todo couldn't check its linked items. ${check.error.message}`
      : isBlocked
        ? "nx-todo can't close the item marked in red. Resolve it first, then delete the task."
        : closesItems
          ? `Its items are deleted in their apps too. ${undo} brings back only the task.`
          : `You can undo this with ${undo}.`

  return (
    <ConfirmDialog
      isOpen={request !== null}
      onOpenChange={close}
      title={`Delete the task “${shown.task.title}”?`}
      description={description}
      consequences={listSubtasks(shown.task)}
      confirmLabel={closesItems ? "Delete all" : "Delete task"}
      isPending={isQueued}
      isConfirmDisabled={(isKnown && isBlocked) || busyId !== null}
      onConfirm={handleConfirm}
    >
      {checks.length > 0 && (
        <DeletionItemList
          checks={checks}
          runningId={busyId}
          onClose={closeItem}
          onFix={fixItem}
        />
      )}
    </ConfirmDialog>
  )
}
