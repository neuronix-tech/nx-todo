import { useProjectOptions } from "@/features/projects/hooks/use-project-options"
import { createProject } from "@/features/projects/services/create-project"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { cn } from "@/lib/utils"

import { OptionPicker } from "@/components/forms/option-picker"
import { IconFolder } from "@tabler/icons-react"

interface ProjectPickerProps {
  value: string | null
  variant?: "outline" | "ghost"
  onChange: (projectId: string | null) => void
}

export function ProjectPicker({
  value,
  variant,
  onChange,
}: ProjectPickerProps) {
  const options = useProjectOptions()
  const selected = options.find((option) => option.value === value)
  const { mutate: create } = useDesktopMutation(createProject, {
    onSuccess: (project) => onChange(project.id),
  })

  function handleChange([projectId]: string[]) {
    onChange(projectId && projectId !== value ? projectId : null)
  }

  const emptyLabel = variant === "ghost" ? "Set project" : "Project"

  return (
    <OptionPicker
      label="Project"
      placeholder="Set project..."
      createLabel="Create project"
      variant={variant}
      className={cn(value === null && "text-muted-foreground")}
      options={options}
      selected={value ? [value] : []}
      onChange={handleChange}
      onCreate={create}
    >
      {selected?.icon ?? <IconFolder />}
      <span className="truncate">{selected?.label ?? emptyLabel}</span>
    </OptionPicker>
  )
}
