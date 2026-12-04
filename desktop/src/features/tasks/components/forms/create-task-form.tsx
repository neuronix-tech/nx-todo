import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { useAttachChoice } from "@/features/integrations/hooks/use-attach-choice"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { newTaskSchema } from "@/features/tasks/schemas/new-task-schema"
import { createTask } from "@/features/tasks/services/create-task"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import type { NewTask } from "@/types/bindings/tasks"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { AppPicker } from "@/features/integrations/components/selectors/app-picker"
import { ProjectPicker } from "@/features/projects/components/selectors/project-picker"
import { TagPicker } from "@/features/tags/components/selectors/tag-picker"
import { DueDatePicker } from "@/features/tasks/components/selectors/due-date-picker"
import { PriorityPicker } from "@/features/tasks/components/selectors/priority-picker"
import { StatusPicker } from "@/features/workflow/components/selectors/status-picker"
import { IconLink } from "@tabler/icons-react"

interface CreateTaskFormProps {
  draft: Partial<NewTask>
  onCreated: (taskId: string) => void
  onDraftChange: (draft: Partial<NewTask>) => void
  onConnect?: () => void
}

export function CreateTaskForm({
  draft,
  onCreated,
  onDraftChange,
  onConnect,
}: CreateTaskFormProps) {
  const { data: statuses = [] } = useStatuses()
  const form = useForm<NewTask>({
    resolver: zodResolver(newTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      statusId: statuses[0]?.id ?? "",
      priority: "none",
      projectId: null,
      dueDate: null,
      tagIds: [],
      links: [],
      ...draft,
    },
  })
  const { control, register, handleSubmit, formState, getValues } = form
  const [apps, setApps] = useState<AppChoice[]>([])
  const { mutate: attach } = useAttachChoice()
  const { mutate, isPending } = useDesktopMutation(createTask, {
    onSuccess: (taskId) => {
      for (const choice of apps) attach({ taskId, choice })
      onCreated(taskId)
    },
  })
  const titleError = formState.errors.title?.message

  return (
    <form
      onSubmit={handleSubmit((values) => {
        if (!isPending) mutate(values)
      })}
      onChange={() => {
        const values = getValues()
        onDraftChange(values.title || values.links[0] ? values : {})
      }}
      onKeyDown={handleFormKeys}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex flex-col gap-3 p-4">
        <input
          autoFocus
          autoComplete="off"
          aria-label="Title"
          aria-invalid={titleError !== undefined}
          placeholder="What needs to be done?"
          className="w-full bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground"
          {...register("title")}
        />
        {titleError && (
          <p role="alert" className="text-xs text-destructive">
            {titleError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <Controller
            name="statusId"
            control={control}
            render={({ field }) => (
              <StatusPicker value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <PriorityPicker value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            name="projectId"
            control={control}
            render={({ field }) => (
              <ProjectPicker value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            name="tagIds"
            control={control}
            render={({ field }) => (
              <TagPicker value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            name="dueDate"
            control={control}
            render={({ field }) => (
              <DueDatePicker value={field.value} onChange={field.onChange} />
            )}
          />
          <AppPicker value={apps} onChange={setApps} onConnect={onConnect} />
        </div>
        <Controller
          name="links"
          control={control}
          render={({ field }) => (
            <label className="flex items-center gap-2 text-muted-foreground">
              <IconLink className="size-3.5 shrink-0" />
              <input
                autoComplete="off"
                aria-label="Link"
                value={field.value[0] ?? ""}
                onChange={(event) =>
                  field.onChange(event.target.value ? [event.target.value] : [])
                }
                placeholder="Paste a link, a file path or a phone number"
                className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
          )}
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-t px-4 py-3">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Kbd>Tab</Kbd> Next
          </span>
          <span className="flex items-center gap-1">
            <Kbd>↵</Kbd> Choose
          </span>
        </div>
        <Button type="submit" isLoading={isPending}>
          Create
          <Kbd className="bg-primary-foreground/15 text-primary-foreground">
            ⌘↵
          </Kbd>
        </Button>
      </div>
    </form>
  )
}
