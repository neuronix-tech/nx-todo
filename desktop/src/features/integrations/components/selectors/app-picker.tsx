import type { AppChoice } from "@/features/integrations/types/app-choice"
import { attachedChoice } from "@/features/integrations/utils/attached-choice"
import { cn } from "@/lib/utils"

import { PickerPopover } from "@/components/forms/picker-popover"
import { AttachSteps } from "@/features/integrations/components/attach/attach-steps"
import { ResourceIcon } from "@/features/resources/components/badges/resource-icon"
import { IconPlugConnected } from "@tabler/icons-react"

interface AppPickerProps {
  value: AppChoice[]
  projectId: string | null
  onTrigger?: (trigger: HTMLButtonElement | null) => void
  onChange: (value: AppChoice[]) => void
  onConnect?: () => void
}

export function AppPicker({
  value,
  projectId,
  onTrigger,
  onChange,
  onConnect,
}: AppPickerProps) {
  const attached = value.map(attachedChoice)

  return (
    <PickerPopover
      label="Apps"
      onTrigger={onTrigger}
      className={cn(value.length === 0 && "text-muted-foreground")}
      contentClassName="w-96"
      renderContent={({ initialSearch, close }) => (
        <AttachSteps
          attached={attached}
          projectId={projectId}
          initialSearch={initialSearch}
          onChoose={(choice) => {
            onChange([...value, choice])
            close()
          }}
          onRemove={({ id }) => {
            onChange(value.filter((choice) => attachedChoice(choice).id !== id))
            close()
          }}
          onConnect={onConnect}
        />
      )}
    >
      {attached.length === 0 && <IconPlugConnected />}
      {attached.map(({ id, provider }) => (
        <ResourceIcon key={id} provider={provider} />
      ))}
      <span className="truncate">
        {attached.map(({ title }) => title).join(", ") || "Apps"}
      </span>
    </PickerPopover>
  )
}
