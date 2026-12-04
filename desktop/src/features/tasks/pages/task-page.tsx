import { useTaskPage } from "@/features/tasks/hooks/use-task-page"
import { useTaskPageKeys } from "@/features/tasks/hooks/use-task-page-keys"
import { taskCode } from "@/features/tasks/utils/task-code"

import { PageContainer } from "@/components/layout/page-container"
import { RenameResourceDialog } from "@/features/resources/components/dialogs/rename-resource-dialog"
import { TaskContent } from "@/features/tasks/components/detail/task-content"
import { TaskPageActions } from "@/features/tasks/components/detail/task-page-actions"

export function TaskPage() {
  const page = useTaskPage()
  const { task } = page
  useTaskPageKeys(page)

  if (!task) return null

  return (
    <div className="absolute inset-0 z-10 flex flex-col bg-background">
      <PageContainer
        title={taskCode(task)}
        breadcrumbs={[{ label: "Tasks", href: "/" }]}
        actions={<TaskPageActions task={task} page={page} />}
      >
        <TaskContent key={task.id} task={task} />
      </PageContainer>
      <RenameResourceDialog />
    </div>
  )
}
