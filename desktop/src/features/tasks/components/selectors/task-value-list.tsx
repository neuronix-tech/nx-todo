import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { createProject } from "@/features/projects/services/create-project"
import { isPriority } from "@/features/tasks/constants/priorities"
import { PRIORITY_OPTIONS } from "@/features/tasks/constants/priority-options"
import { useChangeTasks } from "@/features/tasks/queries/use-change-tasks"
import type { PropertyChange } from "@/features/tasks/types/property-change"
import { sharedValues } from "@/features/tasks/utils/shared-values"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Task } from "@/types/bindings/tasks"

import { OptionList } from "@/components/forms/option-list"
import { DueDateList } from "@/features/tasks/components/selectors/due-date-list"

interface TaskValueListProps {
  field: "status" | "priority" | "project" | "dueDate"
  tasks: Task[]
  onDone: () => void
}

export function TaskValueList({ field, tasks, onDone }: TaskValueListProps) {
  const { mutate } = useChangeTasks()
  const statusOptions = useStatusOptions()
  const projectOptions = useProjectOptions()
  const { mutate: addProject } = useDesktopMutation(createProject, {
    onSuccess: ({ id }) => choose({ field: "projectId", value: id }),
  })

  function choose(change: PropertyChange) {
    mutate({ tasks, change })
    onDone()
  }

  if (field === "status") {
    return (
      <OptionList
        placeholder="Choose a status..."
        options={statusOptions}
        selected={sharedValues(tasks, ({ statusId }) => [statusId]).all}
        onSelect={(value) => choose({ field: "statusId", value })}
      />
    )
  }
  if (field === "priority") {
    return (
      <OptionList
        placeholder="Choose a priority..."
        options={PRIORITY_OPTIONS}
        selected={sharedValues(tasks, ({ priority }) => [priority]).all}
        onSelect={(value) => {
          if (isPriority(value)) choose({ field: "priority", value })
        }}
      />
    )
  }
  if (field === "project") {
    return (
      <OptionList
        placeholder="Choose a project..."
        createLabel="Create project"
        options={projectOptions}
        selected={
          sharedValues(tasks, ({ projectId }) => (projectId ? [projectId] : []))
            .all
        }
        onSelect={(value) => choose({ field: "projectId", value })}
        onCreate={addProject}
      />
    )
  }
  return (
    <DueDateList
      value={
        sharedValues(tasks, ({ dueDate }) => (dueDate ? [dueDate] : []))
          .all[0] ?? null
      }
      onSelect={(value) => choose({ field: "dueDate", value })}
    />
  )
}
