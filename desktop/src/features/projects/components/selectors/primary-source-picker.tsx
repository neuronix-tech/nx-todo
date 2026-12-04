import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { describeSource } from "@/features/projects/utils/describe-source"
import { sourceKey } from "@/features/projects/utils/source-key"
import type { Project, ProjectSource } from "@/types/bindings/projects"

import { OptionPicker } from "@/components/forms/option-picker"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconChevronDown, IconPencil } from "@tabler/icons-react"

const OWN = "own"

interface PrimarySourcePickerProps {
  project: Project
  onChange: (source: ProjectSource | null) => void
}

export function PrimarySourcePicker({
  project,
  onChange,
}: PrimarySourcePickerProps) {
  const { sources } = project
  const primary = sources.find(({ isPrimary }) => isPrimary)
  const current = primary ? sourceKey(primary) : OWN
  const app = primary && INTEGRATION_DETAILS[primary.provider]
  const hint = app
    ? `When the ${app.hasProjectIcons ? "name or icon" : "name"} changes in ${app.label}, it changes here too.`
    : "They only change when you change them here."

  function handleChange([value]: string[]) {
    if (!value || value === current) return
    onChange(sources.find((source) => sourceKey(source) === value) ?? null)
  }

  return (
    <div className="flex items-center gap-4 border-t px-4 py-3 text-xs">
      <div className="min-w-0 flex-1">
        <p className="font-medium">Name and icon</p>
        <p className="text-muted-foreground">{hint}</p>
      </div>
      <OptionPicker
        label="Where the name and icon come from"
        placeholder="Choose where they come from..."
        className="max-w-52 shrink-0"
        options={[
          {
            value: OWN,
            label: "Set by me",
            icon: <IconPencil />,
          },
          ...sources.map((source) => ({
            value: sourceKey(source),
            label: `From ${source.name}`,
            detail: describeSource(source),
            icon: <ResourceIcon provider={source.provider} />,
          })),
        ]}
        selected={[current]}
        onChange={handleChange}
      >
        {primary ? (
          <ResourceIcon provider={primary.provider} />
        ) : (
          <IconPencil />
        )}
        <span className="truncate">
          {primary ? `From ${describeSource(primary)}` : "Set by me"}
        </span>
        <IconChevronDown className="text-muted-foreground" />
      </OptionPicker>
    </div>
  )
}
