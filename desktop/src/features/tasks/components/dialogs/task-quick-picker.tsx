import { PRIORITY_OPTIONS } from "@/features/tasks/constants/priority-options"
import { isPriority } from "@/features/tasks/constants/priorities"
import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { createTag } from "@/features/tags/services/create-tag"
import { createProject } from "@/features/projects/services/create-project"
import { useTagOptions } from "@/features/tags/hooks/use-tag-options"
import { useTaskOptions } from "@/features/tasks/hooks/use-task-options"
import { useTask } from "@/features/tasks/hooks/use-task"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useMergeTasks } from "@/features/duplicates/hooks/use-merge-tasks"
import { useChangeTask } from "@/features/tasks/queries/use-change-task"
import { useTaskDialogStore } from "@/features/tasks/store/task-dialog-store"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { PropertyChange } from "@/features/tasks/types/property-change"

import { OptionList } from "@/components/forms/option-list"
import { CommandDialog } from "@/components/ui/command"
import { AlarmTimeList } from "@/features/alarms/components/selectors/alarm-time-list"
import { DueDateList } from "@/features/tasks/components/selectors/due-date-list"

export function TaskQuickPicker() {
  const picker = useTaskDialogStore((state) => state.quickPicker)
  const close = useTaskDialogStore((state) => state.closeQuickPicker)
  const task = useTask(picker?.taskId ?? null)
  const statusOptions = useStatusOptions()
  const projectOptions = useProjectOptions()
  const tagOptions = useTagOptions()
  const taskOptions = useTaskOptions(task?.id ?? null)
  const { data: tasks = [] } = useTasks()
  const askToMerge = useMergeTasks()
  const { mutate: change } = useChangeTask()
  const { mutate: addTag } = useDesktopMutation(createTag, {
    onSuccess: (tag) => toggleTag(tag.id),
  })
  const { mutate: addProject } = useDesktopMutation(createProject, {
    onSuccess: (project) =>
      applyAndClose({ field: "projectId", value: project.id }),
  })

  function apply(value: PropertyChange) {
    if (task) change({ task, change: value })
  }

  function applyAndClose(value: PropertyChange) {
    apply(value)
    close()
  }

  function toggleTag(tagId: string) {
    if (!task) return
    apply({
      field: "tagIds",
      value: task.tagIds.includes(tagId)
        ? task.tagIds.filter((current) => current !== tagId)
        : [...task.tagIds, tagId],
    })
  }

  function toggleBlocker(blockerId: string) {
    if (!task) return
    apply({
      field: "blockerIds",
      value: task.blockerIds.includes(blockerId)
        ? task.blockerIds.filter((current) => current !== blockerId)
        : [...task.blockerIds, blockerId],
    })
  }

  function setPriority(value: string) {
    if (isPriority(value)) applyAndClose({ field: "priority", value })
  }

  function handleMerge(otherId: string) {
    const other = tasks.find(({ id }) => id === otherId)
    close()
    if (task && other) askToMerge(task, other)
  }

  return (
    <CommandDialog
      open={picker !== null && task !== null}
      onOpenChange={close}
      title={task?.title}
      description="Change the task"
    >
      {task && picker?.field === "status" && (
        <OptionList
          placeholder="Choose a status..."
          options={statusOptions}
          selected={[task.statusId]}
          onSelect={(value) => applyAndClose({ field: "statusId", value })}
        />
      )}
      {task && picker?.field === "priority" && (
        <OptionList
          placeholder="Choose a priority..."
          options={PRIORITY_OPTIONS}
          selected={[task.priority]}
          onSelect={setPriority}
        />
      )}
      {task && picker?.field === "project" && (
        <OptionList
          placeholder="Choose a project..."
          createLabel="Create project"
          options={projectOptions}
          selected={task.projectId ? [task.projectId] : []}
          onSelect={(value) => applyAndClose({ field: "projectId", value })}
          onCreate={addProject}
        />
      )}
      {task && picker?.field === "tags" && (
        <OptionList
          placeholder="Add tags..."
          createLabel="Create tag"
          options={tagOptions}
          selected={task.tagIds}
          onSelect={toggleTag}
          onCreate={addTag}
        />
      )}
      {task && picker?.field === "blockers" && (
        <OptionList
          placeholder="Choose the tasks that block this one..."
          options={taskOptions}
          selected={task.blockerIds}
          onSelect={toggleBlocker}
        />
      )}
      {task && picker?.field === "merge" && (
        <OptionList
          placeholder="Choose the task to merge into this one..."
          options={taskOptions}
          selected={[]}
          onSelect={handleMerge}
        />
      )}
      {task && picker?.field === "alarm" && (
        <AlarmTimeList task={task} onDone={close} />
      )}
      {task && picker?.field === "dueDate" && (
        <DueDateList
          value={task.dueDate}
          onSelect={(value) => applyAndClose({ field: "dueDate", value })}
        />
      )}
    </CommandDialog>
  )
}
