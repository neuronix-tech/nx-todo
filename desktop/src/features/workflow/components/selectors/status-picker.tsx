import { useStatusOptions } from "@/features/workflow/hooks/use-status-options"

import { OptionPicker } from "@/components/forms/option-picker"

interface StatusPickerProps {
  value: string
  variant?: "outline" | "ghost"
  onChange: (statusId: string) => void
}

export function StatusPicker({ value, variant, onChange }: StatusPickerProps) {
  const options = useStatusOptions()
  const selected = options.find((option) => option.value === value)

  return (
    <OptionPicker
      label="Status"
      placeholder="Set status..."
      variant={variant}
      options={options}
      selected={[value]}
      onChange={([statusId]) => statusId && onChange(statusId)}
    >
      {selected?.icon}
      <span className="truncate">{selected?.label ?? "Status"}</span>
    </OptionPicker>
  )
}
