import type { ReactElement } from "react"

import {
  SCHEDULE,
  useSchedule,
} from "@/features/integrations/hooks/use-schedule"
import { useAttachStore } from "@/features/integrations/store/attach-store"
import { appResources } from "@/features/resources/utils/app-resources"
import { openTaskResources } from "@/features/resources/services/open-task-resources"
import { useConfirmDeleteTask } from "@/features/tasks/hooks/use-confirm-delete-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { TaskMenuShortcut } from "@/features/tasks/components/menus/task-menu-shortcut"
import {
  IconAntennaBars5,
  IconArrowMerge,
  IconCalendar,
  IconClock,
  IconCircleHalf2,
  IconExternalLink,
  IconFolder,
  IconPlugConnected,
  IconLock,
  IconTag,
  IconTrash,
} from "@tabler/icons-react"

interface TaskContextMenuProps {
  task: Task
  children: ReactElement<Record<string, unknown>>
}

export function TaskContextMenu({ task, children }: TaskContextMenuProps) {
  const openQuickPicker = useTaskDialogStore((state) => state.openQuickPicker)
  const openAttach = useAttachStore((state) => state.openAttach)
  const askToDelete = useConfirmDeleteTask()
  const schedule = useSchedule()
  const { mutate: openAll } = useDesktopMutation(openTaskResources)

  return (
    <ContextMenu>
      <ContextMenuTrigger render={children} />
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "status")}>
          <IconCircleHalf2 />
          Status
          <TaskMenuShortcut action="setStatus" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "priority")}>
          <IconAntennaBars5 />
          Priority
          <TaskMenuShortcut action="setPriority" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "tags")}>
          <IconTag />
          Tags
          <TaskMenuShortcut action="setTags" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "project")}>
          <IconFolder />
          Project
          <TaskMenuShortcut action="setProject" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "dueDate")}>
          <IconCalendar />
          Due date
          <TaskMenuShortcut action="setDueDate" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "blockers")}>
          <IconLock />
          Blocked by
          <TaskMenuShortcut action="setBlockers" />
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={() => openQuickPicker(task.id, "merge")}>
          <IconArrowMerge />
          Merge with another task
          <TaskMenuShortcut action="mergeTask" />
        </ContextMenuItem>
        <ContextMenuItem onClick={() => openAttach(task.id)}>
          <IconPlugConnected />
          Link to an app
          <TaskMenuShortcut action="attachLink" />
        </ContextMenuItem>
        {schedule.isConnected && (
          <ContextMenuItem onClick={() => schedule.open(task)}>
            <IconClock />
            {SCHEDULE}
            <TaskMenuShortcut action="scheduleTask" />
          </ContextMenuItem>
        )}
        {appResources(task.resources).length > 0 && (
          <ContextMenuItem onClick={() => openAll(task.id)}>
            <IconExternalLink />
            Open linked items
            <TaskMenuShortcut action="openLinks" />
          </ContextMenuItem>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          onClick={() => askToDelete(task)}
        >
          <IconTrash />
          Delete task
          <TaskMenuShortcut action="deleteTask" />
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}
