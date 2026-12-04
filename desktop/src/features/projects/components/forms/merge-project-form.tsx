import { useState, type FormEvent } from "react"

import { useProjects } from "@/features/projects/queries/use-projects"
import { mergeProjects } from "@/features/projects/services/merge-projects"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Project } from "@/types/bindings/projects"

import { AppDialogFooter } from "@/components/dialogs/app-dialog"
import { OptionPicker } from "@/components/forms/option-picker"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { ProjectIcon } from "@/features/projects/components/badges/project-icon"

interface MergeProjectFormProps {
  project: Project
  onClose: () => void
}

export function MergeProjectForm({ project, onClose }: MergeProjectFormProps) {
  const { data: projects = [] } = useProjects()
  const [targetId, setTargetId] = useState("")
  const target = projects.find((current) => current.id === targetId)
  const { mutate, isPending } = useDesktopMutation(
    () => mergeProjects(project.id, targetId),
    { onSuccess: onClose }
  )

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (target) mutate()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field className="gap-1 px-4 py-2">
        <FieldLabel>Merge into</FieldLabel>
        <OptionPicker
          label="Merge into"
          placeholder="Search projects..."
          className="justify-start"
          options={projects
            .filter((current) => current.id !== project.id)
            .map((current) => ({
              value: current.id,
              label: current.name,
              icon: <ProjectIcon icon={current.icon} />,
            }))}
          selected={[targetId]}
          onChange={([next]) => next && setTargetId(next)}
        >
          <ProjectIcon icon={target?.icon} />
          <span className="truncate">{target?.name ?? "Choose a project"}</span>
        </OptionPicker>
      </Field>
      <AppDialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        {target && (
          <Button type="submit" isLoading={isPending}>
            Merge
          </Button>
        )}
      </AppDialogFooter>
    </form>
  )
}
