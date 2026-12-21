import { useNavigate } from "react-router"

import { useAttachChoice } from "@/features/integrations/hooks/use-attach-choice"
import { useAttachStore } from "@/features/integrations/store/attach-store"
import type {
  AppChoice,
  AttachedApp,
} from "@/features/integrations/types/app-choice"
import { appResources } from "@/features/resources/utils/app-resources"
import { useDetachResource } from "@/features/resources/hooks/use-detach-resource"
import { useTask } from "@/features/tasks/hooks/reading/use-task"
import { useLastPresent } from "@/hooks/dom/use-last-present"

import { CommandDialog } from "@/components/ui/command"
import { AttachSteps } from "@/features/integrations/components/attach/attach-steps"

export function AttachDialog() {
  const { taskId, opening, closeAttach } = useAttachStore()
  const task = useLastPresent(useTask(taskId))
  const { mutate: attach } = useAttachChoice()
  const navigate = useNavigate()
  const askToDetach = useDetachResource()

  function handleChoose(choice: AppChoice) {
    closeAttach()
    if (task) attach({ taskId: task.id, choice })
  }

  function handleRemove(app: AttachedApp) {
    const resource = task?.resources.find(({ id }) => id === app.id)
    closeAttach()
    if (resource) askToDetach(resource)
  }

  function handleConnect() {
    closeAttach()
    void navigate("/integrations")
  }

  return (
    <CommandDialog
      open={taskId !== null}
      onOpenChange={closeAttach}
      title="Link to an app"
      description={task?.title}
      className="top-[12%] sm:max-w-xl"
    >
      {task && (
        <AttachSteps
          key={opening}
          attached={appResources(task.resources)}
          projectId={task.projectId}
          onChoose={handleChoose}
          onRemove={handleRemove}
          onConnect={handleConnect}
        />
      )}
    </CommandDialog>
  )
}
