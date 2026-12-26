import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { TASK_TABS } from "@/features/views/constants/task-tabs"
import { useNewTaskDefaults } from "@/features/views/hooks/use-new-task-defaults"
import { usePageTab } from "@/features/views/hooks/use-page-tab"
import { useShortcutLabel } from "@/features/shortcuts/hooks/use-shortcut-label"
import { countOf } from "@/lib/format/count-of"

import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { IconChecklist } from "@tabler/icons-react"

export function EmptyTab({ otherCount }: { otherCount: number }) {
  const { tab, setTab } = usePageTab()
  const openCreate = useTaskDialogStore((state) => state.openCreate)
  const defaults = useNewTaskDefaults()
  const allKeys = useShortcutLabel("showAll")
  const newTaskKeys = useShortcutLabel("newTask")

  return (
    <NoDataEmptyState
      icon={<IconChecklist />}
      title={TASK_TABS.find(({ value }) => value === tab)?.emptyTitle ?? ""}
      description={`${countOf(otherCount, "tasks")} on this page ${otherCount === 1 ? "has" : "have"} another status.`}
      action={
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setTab("all")}>
            All tasks
            <Kbd>{allKeys}</Kbd>
          </Button>
          <Button onClick={() => openCreate(defaults)}>
            New task
            <Kbd className="bg-primary-foreground/15 text-primary-foreground">
              {newTaskKeys}
            </Kbd>
          </Button>
        </div>
      }
    />
  )
}
