import type { ReactElement } from "react"

import { useAttachLinkStore } from "@/features/resources/store/attach-link-store"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useDeleteTask } from "@/features/tasks/queries/use-delete-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import {
  IconAntennaBars5,
  IconCircleHalf2,
  IconExternalLink,
  IconFolder,
  IconLink,
  IconTag,
  IconTrash,
} from "@tabler/icons-react"

interface TaskContextMenuProps {
  task: Task
  children: ReactElement<Record<string, unknown>>
}

export function TaskContextMenu({ task, children }: TaskContextMenuProps) {
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachLinkStore((state) => state.openAttach)
  const { mutate: remove } = useDeleteTask()
  const { mutate: openAll } = useDesktopMutation(openTaskResources)

  return (
    <ContextMenu>
      <ContextMenuTrigger render={children} />
      <ContextMenuContent className="w-48">
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "status")}>
          <IconCircleHalf2 />
          Status
          <ContextMenuShortcut>S</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "priority")}>
          <IconAntennaBars5 />
          Priority
          <ContextMenuShortcut>P</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "tags")}>
          <IconTag />
          Tags
          <ContextMenuShortcut>T</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "project")}>
          <IconFolder />
          Project
          <ContextMenuShortcut>R</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => openAttach(task.id)}>
          <IconLink />
          Attach link
          <ContextMenuShortcut>A</ContextMenuShortcut>
        </ContextMenuItem>
        {task.resources.length > 0 && (
          <ContextMenuItem onClick={() => openAll(task.id)}>
            <IconExternalLink />
            Open links
            <ContextMenuShortcut>O</ContextMenuShortcut>
          </ContextMenuItem>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onClick={() => remove(task)}>
          <IconTrash />
          Delete
          <ContextMenuShortcut>⌫</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
