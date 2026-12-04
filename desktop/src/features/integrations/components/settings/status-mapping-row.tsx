import { saveStatusMapping } from "@/features/integrations/services/save-status-mapping"
import { externalStatusLabel } from "@/features/integrations/utils/external-status-label"
import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Provider, StatusMapping } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { OptionPicker } from "@/components/forms/option-picker"
import { IconArrowsLeftRight, IconEyeOff } from "@tabler/icons-react"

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
  const value = mapping.statusId ?? IGNORED
  const selected = options.find((option) => option.value === value)
  const { mutate } = useDesktopMutation((statusId: string) =>
    saveStatusMapping(
      provider,
      mapping.externalStatus,
      statusId === IGNORED ? null : statusId
    )
  )

  return (
    <SettingRow
      label={externalStatusLabel(mapping.externalStatus)}
      hint={mapping.examples}
      control={
        <>
          <IconArrowsLeftRight className="size-3.5 text-muted-foreground" />
          <OptionPicker
            label={`Status for ${externalStatusLabel(mapping.externalStatus)}`}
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
