import { Fragment } from "react"

import { useShortcutLabels } from "@/features/shortcuts/hooks/use-shortcut-labels"
import { useTaskMenuItems } from "@/features/tasks/hooks/actions/use-task-menu-items"
import type { Task } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconDots } from "@tabler/icons-react"

export function SelectionMenu({ tasks }: { tasks: Task[] }) {
  const groups = useTaskMenuItems(tasks)
  const labelOf = useShortcutLabels()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className="rounded-full" />}
      >
        <IconDots />
        Actions
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
        sideOffset={8}
        className="w-56"
      >
        {groups.map((group, index) => (
          <Fragment key={group[0]?.id}>
            {index > 0 && <DropdownMenuSeparator />}
            {group.map(
              ({ id, label, icon: ItemIcon, shortcut, isDestructive, run }) => (
                <DropdownMenuItem
                  key={id}
                  variant={isDestructive ? "destructive" : "default"}
                  onClick={run}
                >
                  <ItemIcon />
                  {label}
                  <DropdownMenuShortcut>
                    {labelOf(shortcut)}
                  </DropdownMenuShortcut>
                </DropdownMenuItem>
              )
            )}
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
