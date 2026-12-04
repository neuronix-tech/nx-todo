import { useState } from "react"

import { renameExternalStatus } from "@/features/integrations/services/rename-external-status"
import { saveStatusMapping } from "@/features/integrations/services/save-status-mapping"
import { externalStatusLabel } from "@/features/integrations/utils/external-status-label"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Provider, StatusMapping } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { OptionPicker } from "@/components/forms/option-picker"
import { Hint } from "@/components/feedback/hint"
import { NameDialog } from "@/components/dialogs/name-dialog"
import { Button } from "@/components/ui/button"
import {
  IconArrowsLeftRight,
  IconEyeOff,
  IconPencil,
} from "@tabler/icons-react"

const IGNORED = "ignored"

interface StatusMappingRowProps {
  provider: Provider
  mapping: StatusMapping
}

export function StatusMappingRow({ provider, mapping }: StatusMappingRowProps) {
  const statusOptions = useStatusOptions()
  const options = [
    ...statusOptions,
    { value: IGNORED, label: "Don't import", icon: <IconEyeOff /> },
  ]
  const name = mapping.label || externalStatusLabel(mapping.externalStatus)
  const value = mapping.statusId ?? IGNORED
  const selected = options.find((option) => option.value === value)
  const { mutate } = useDesktopMutation((statusId: string) =>
    saveStatusMapping(
      provider,
      mapping.externalStatus,
      statusId === IGNORED ? null : statusId
    )
  )

  const [isRenaming, setRenaming] = useState(false)
  const { mutate: rename, isPending: isSavingName } = useDesktopMutation(
    (label: string) =>
      renameExternalStatus(provider, mapping.externalStatus, label),
    { onSuccess: () => setRenaming(false) }
  )

  return (
    <SettingRow
      label={name}
      hint={mapping.examples}
      control={
        <>
          {provider === "orca" && (
            <Hint label="Rename column">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Rename ${name}`}
                onClick={() => setRenaming(true)}
              >
                <IconPencil />
              </Button>
            </Hint>
          )}
          <NameDialog
            isOpen={isRenaming}
            onOpenChange={setRenaming}
            title="Rename column"
            initialName={name}
            isPending={isSavingName}
            onSave={rename}
          />
          <IconArrowsLeftRight className="size-3.5 text-muted-foreground" />
          <OptionPicker
            label={`Status for ${name}`}
            placeholder="Choose a status..."
            options={options}
            selected={[value]}
            onChange={([statusId]) => statusId && mutate(statusId)}
            className="w-40 justify-start"
          >
            {selected?.icon}
            <span className="truncate">{selected?.label}</span>
          </OptionPicker>
        </>
      }
    />
  )
}
