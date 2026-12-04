import { DUE_LEVELS } from "@/features/tasks/constants/due-levels"
import type { DueLevel } from "@/features/tasks/utils/due-level"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"
import type { Task } from "@/types/bindings/tasks"

import { BoardCard } from "@/features/tasks/components/board/board-card"

interface DueColumnProps {
  level: DueLevel
  label: string
  tasks: Task[]
}

export function DueColumn({ level, label, tasks }: DueColumnProps) {
  const { tone, icon: LevelIcon } = DUE_LEVELS[level]

  return (
    <section aria-label={label} className="flex min-w-56 flex-1 flex-col gap-2">
      <header
        className={cn(
          "flex h-11 shrink-0 items-center gap-2 rounded-lg px-3",
          tasks.length > 0
            ? toneClasses(tone).badge
            : "border text-muted-foreground"
        )}
      >
        <LevelIcon className="size-4" />
        <span className="text-lg font-bold tabular-nums">{tasks.length}</span>
        <span className="text-xs font-medium">{label}</span>
      </header>
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-0.5 pb-8">
        {tasks.map((task) => (
          <BoardCard key={task.id} task={task} isDone={false} />
        ))}
      </div>
    </section>
  )
}
