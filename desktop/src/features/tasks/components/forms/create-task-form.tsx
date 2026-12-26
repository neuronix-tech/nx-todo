import { zodResolver } from "@hookform/resolvers/zod"
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { Controller, useController, useForm, useWatch } from "react-hook-form"

import { useAlarmActions } from "@/features/alarms/hooks/use-alarm-actions"
import type { AlarmPlan } from "@/features/alarms/types/alarm-plan"
import type { MarkdownFieldHandle } from "@/features/editor/types/markdown-field-handle"
import { useAttachChoice } from "@/features/integrations/hooks/use-attach-choice"
import type { AppChoice } from "@/features/integrations/types/app-choice"
import { useCreateTaskKeys } from "@/features/tasks/hooks/actions/use-create-task-keys"
import { newTaskSchema } from "@/features/tasks/schemas/new-task-schema"
import { createTask } from "@/features/tasks/services/create-task"
import { useCreateTaskStore } from "@/features/tasks/store/create-task-store"
import type { TaskDraft } from "@/features/tasks/types/task-draft"
import { hasChanges } from "@/features/tasks/utils/has-changes"
import { useStatuses } from "@/features/workflow/queries/use-statuses"
import { firstStatus } from "@/features/workflow/utils/first-status"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { handleFormKeys } from "@/lib/keyboard/handle-form-keys"
import { cn } from "@/lib/utils"
import type { NewTask } from "@/types/bindings/tasks"

import { AutosizeTextarea } from "@/components/forms/autosize-textarea"
import { AlarmPlanPicker } from "@/features/alarms/components/selectors/alarm-plan-picker"
import { MarkdownField } from "@/features/editor/components/markdown-field"
import { AppPicker } from "@/features/integrations/components/selectors/app-picker"
import { ProjectPicker } from "@/features/projects/components/selectors/project-picker"
import { TagPicker } from "@/features/tags/components/selectors/tag-picker"
import { CreateTaskFooter } from "@/features/tasks/components/forms/create-task-footer"
import { CreateTaskHeader } from "@/features/tasks/components/forms/create-task-header"
import { DueDatePicker } from "@/features/tasks/components/selectors/due-date-picker"
import { PriorityPicker } from "@/features/tasks/components/selectors/priority-picker"
import { StatusPicker } from "@/features/workflow/components/selectors/status-picker"

interface CreateTaskFormProps {
  defaults?: Partial<NewTask>
  draft: TaskDraft | null
  canExpand?: boolean
  onCreated: (taskId: string, keepOpen: boolean) => void
  onDraftChange: (draft: TaskDraft | null) => void
  onClose: () => void
  onConnect?: () => void
}

function singleLine(value: string): string {
  return value.replace(/\s*\n+\s*/g, " ")
}

function keepsForNext(choice: AppChoice): boolean {
  return choice.kind === "issue" || choice.kind === "worktree"
}

export function CreateTaskForm({
  defaults,
  draft,
  canExpand = false,
  onCreated,
  onDraftChange,
  onClose,
  onConnect,
}: CreateTaskFormProps) {
  const { data: statuses = [] } = useStatuses()
  const [start] = useState<TaskDraft>(() => ({
    values: {
      title: "",
      description: "",
      statusId: firstStatus(statuses, "open")?.id ?? "",
      priority: "none",
      projectId: null,
      dueDate: null,
      tagIds: [],
      links: [],
      ...defaults,
    },
    apps: [],
    alarm: null,
  }))
  const form = useForm<NewTask>({
    resolver: zodResolver(newTaskSchema),
    defaultValues: draft?.values ?? start.values,
  })
  const {
    control,
    handleSubmit,
    formState,
    subscribe,
    getValues,
    setValue,
    setFocus,
  } = form
  const { field: title } = useController({ control, name: "title" })
  const projectId = useWatch({ control, name: "projectId" })
  const dueDate = useWatch({ control, name: "dueDate" })
  const [apps, setApps] = useState<AppChoice[]>(draft?.apps ?? [])
  const [alarm, setAlarm] = useState<AlarmPlan | null>(draft?.alarm ?? null)
  const { save: saveAlarm } = useAlarmActions()
  const [editorKey, setEditorKey] = useState(0)
  const description = useRef<MarkdownFieldHandle>(null)
  const [appsTrigger, setAppsTrigger] = useState<HTMLButtonElement | null>(null)
  const startAnother = useRef(false)
  const isExpanded = useCreateTaskStore(
    (state) => state.isExpanded && canExpand
  )
  const toggleExpanded = useCreateTaskStore((state) => state.toggleExpanded)
  const { mutate: attach } = useAttachChoice()
  const { mutate, isPending } = useDesktopMutation(createTask, {
    onSuccess: (taskId) => {
      for (const choice of apps) attach({ taskId, choice })
      if (alarm) saveAlarm({ id: null, taskId, plan: alarm })
      const keepOpen =
        startAnother.current || useCreateTaskStore.getState().createMore
      if (keepOpen) startNext()
      onCreated(taskId, keepOpen)
    },
  })
  const titleError = formState.errors.title?.message

  useEffect(() => {
    const keep = (values: NewTask) => {
      const current = { values: { ...values }, apps, alarm }
      onDraftChange(hasChanges(current, start) ? current : null)
    }
    keep(getValues())
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => keep(values),
    })
  }, [subscribe, getValues, onDraftChange, start, apps, alarm])

  function startNext() {
    setValue("title", "")
    setValue("description", "")
    setApps((current) => current.filter(keepsForNext))
    setEditorKey((current) => current + 1)
    setFocus("title")
  }

  const submit = handleSubmit((values) => {
    if (!isPending) mutate(values)
  })

  function create(another: boolean) {
    startAnother.current = another
    void submit()
  }

  const handleKeyDownCapture = useCreateTaskKeys({
    onCreate: create,
    onToggleExpanded: canExpand ? toggleExpanded : undefined,
    onChooseApps: () => appsTrigger?.click(),
  })

  function handleTitleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    title.onChange(singleLine(event.target.value))
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.metaKey) return
    event.preventDefault()
    event.stopPropagation()
    description.current?.focus()
  }

  function handleSubmitEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    create(false)
  }

  return (
    <form
      onSubmit={handleSubmitEvent}
      onKeyDownCapture={handleKeyDownCapture}
      onKeyDown={handleFormKeys}
      className="flex min-h-0 flex-1 flex-col"
    >
      <CreateTaskHeader canExpand={canExpand} onClose={onClose} />
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pt-3 pb-4">
        <AutosizeTextarea
          {...title}
          autoFocus
          autoComplete="off"
          aria-label="Title"
          aria-invalid={titleError !== undefined}
          placeholder="Task title"
          className="text-lg font-semibold"
          onChange={handleTitleChange}
          onKeyDown={handleTitleKeyDown}
        />
        {titleError && (
          <p role="alert" className="text-xs text-destructive">
            {titleError}
          </p>
        )}
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <MarkdownField
              key={editorKey}
              ref={description}
              label="Description"
              placeholder="Add a description, paste an image, or press / for options..."
              value={field.value}
              onChange={field.onChange}
              className={cn(
                "min-h-16 flex-1 overflow-y-auto text-sm [&_.markdown]:outline-none",
                isExpanded && "[&_.markdown]:min-h-full",
                !isExpanded && "[&_.markdown]:min-h-16",
                !isExpanded && (canExpand ? "max-h-72" : "max-h-48")
              )}
            />
          )}
        />
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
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
          <AlarmPlanPicker
            value={alarm}
            dueDate={dueDate}
            onChange={setAlarm}
          />
          <AppPicker
            value={apps}
            projectId={projectId}
            onTrigger={setAppsTrigger}
            onChange={setApps}
            onConnect={onConnect}
          />
        </div>
      </div>
      <CreateTaskFooter isCreating={isPending} />
    </form>
  )
}
