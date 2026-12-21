import { Fragment } from "react"

import { useShortcutLabels } from "@/features/shortcuts/hooks/use-shortcut-labels"
import { useTaskMenuItems } from "@/features/tasks/hooks/actions/use-task-menu-items"
import { countOf } from "@/lib/format/count-of"
import type { Task } from "@/types/bindings/tasks"

import {
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
} from "@/components/ui/context-menu"

export function TaskMenuContent({ tasks }: { tasks: Task[] }) {
  const groups = useTaskMenuItems(tasks)
  const labelOf = useShortcutLabels()

  return (
    <ContextMenuContent className="w-56">
      {tasks.length > 1 && (
        <ContextMenuGroup>
          <ContextMenuLabel>{countOf(tasks.length, "tasks")}</ContextMenuLabel>
        </ContextMenuGroup>
      )}
      {groups.map((group, index) => (
        <Fragment key={group[0]?.id}>
          {index > 0 && <ContextMenuSeparator />}
          {group.map(
            ({ id, label, icon: ItemIcon, shortcut, isDestructive, run }) => (
              <ContextMenuItem
                key={id}
                variant={isDestructive ? "destructive" : "default"}
                onClick={run}
              >
                <ItemIcon />
                {label}
                <ContextMenuShortcut>{labelOf(shortcut)}</ContextMenuShortcut>
              </ContextMenuItem>
            )
          )}
        </Fragment>
      ))}
    </ContextMenuContent>
  )
}
