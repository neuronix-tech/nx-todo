import { Link } from "react-router"

import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"

import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { IconChecklist } from "@tabler/icons-react"

export function EmptyBoard() {
  const openCreate = useTaskDialogStore((state) => state.openCreate)

  return (
    <NoDataEmptyState
      icon={<IconChecklist />}
      title="Your board is empty"
      description="Create a task, or connect Orca and Linear to bring in the work you already have."
      action={
        <div className="flex items-center gap-2">
          <Button variant="outline" render={<Link to="/integrations" />}>
            Connect tools
          </Button>
          <Button onClick={() => openCreate()}>
            New task
            <Kbd className="bg-primary-foreground/15 text-primary-foreground">
              C
            </Kbd>
          </Button>
        </div>
      }
    />
  )
}
