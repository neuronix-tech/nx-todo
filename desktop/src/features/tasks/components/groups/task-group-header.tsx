import { useEffect, useRef } from "react"

import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { BAR_SPACE } from "@/features/tasks/constants/row-sizes"
import { useTaskFocusStore } from "@/features/tasks/store/task-focus-store"
import type { TaskGroup } from "@/features/tasks/types/task-group"
import { useViewStore } from "@/features/views/store/view-store"
import { cn } from "@/lib/utils"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { RecentFirst } from "@/features/tasks/components/groups/recent-first"
import { StatusIcon } from "@/features/workflow/components/badges/status-icon"
import { IconChevronDown } from "@tabler/icons-react"

interface TaskGroupHeaderProps {
  group: TaskGroup
  top: number
}

export function TaskGroupHeader({ group, top }: TaskGroupHeaderProps) {
  const { path } = useTaskListPage()
  const toggleGroup = useViewStore((state) => state.toggleGroup)
  const { status, tasks, isCollapsed, isRecentFirst } = group
  const focusGroup = useTaskFocusStore((state) => state.focusGroup)
  const header = useRef<HTMLElement>(null)
  const isHighlighted = useTaskFocusStore(
    (state) => state.focusedGroupId === status.id
  )
  const isOutlined = useTaskFocusStore(
    (state) => state.focusedGroupId === status.id && state.isFromKeyboard
  )

  useEffect(() => {
    if (isHighlighted) header.current?.scrollIntoView({ block: "nearest" })
  }, [isHighlighted, isCollapsed])

  function handleClick() {
    toggleGroup(path, status.id)
    focusGroup(status.id)
  }

  return (
    <header
      ref={header}
      data-motion-key={`header-${status.id}`}
      className="sticky z-10 bg-background"
      style={{
        top,
        scrollMarginTop: top,
        scrollMarginBottom: isOutlined ? BAR_SPACE : 0,
      }}
    >
      <button
        type="button"
        aria-expanded={!isCollapsed}
        data-highlighted={isHighlighted || undefined}
        data-outlined={isOutlined || undefined}
        onClick={handleClick}
        className="flex h-8 w-full items-center gap-2 rounded-md bg-muted px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/30 data-highlighted:bg-row-highlight data-outlined:inset-ring data-outlined:inset-ring-row-outline"
      >
        <IconChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform",
            isCollapsed && "-rotate-90"
          )}
        />
        <StatusIcon status={status} />
        <TruncatedText text={status.name} />
        <span className="font-normal text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        {isRecentFirst && tasks.length > 0 && <RecentFirst />}
      </button>
    </header>
  )
}
