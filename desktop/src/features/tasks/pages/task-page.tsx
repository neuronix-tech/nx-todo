import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useStepKeys } from "@/features/tasks/hooks/use-step-keys"
import { useTaskPage } from "@/features/tasks/hooks/use-task-page"
import { taskCode } from "@/features/tasks/utils/task-code"

import { PageContainer } from "@/components/layout/page-container"
import { RenameResourceDialog } from "@/features/resources/components/dialogs/rename-resource-dialog"
import { TaskContent } from "@/features/tasks/components/detail/task-content"
import { TaskPageActions } from "@/features/tasks/components/detail/task-page-actions"

export function TaskPage() {
  const page = useTaskPage()
  const { task } = page
  useStepKeys(page)
  const { path, title, parents } = useTaskListPage()

  if (!task) return null

  return (
    <div className="absolute inset-0 z-10 flex flex-col bg-background">
      <PageContainer
        title={taskCode(task)}
        breadcrumbs={[...parents, { label: title, href: path }]}
        actions={<TaskPageActions task={task} page={page} />}
      >
        <TaskContent key={task.id} task={task} />
      </PageContainer>
      <RenameResourceDialog />
    </div>
  )
}
