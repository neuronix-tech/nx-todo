import { OptionPicker } from "@/components/forms/option-picker"
import type { PickerOption } from "@/components/forms/option-list"

interface ValuePickerProps {
  label: string
  options: PickerOption[]
  value: string
  emptyLabel?: string
  onChange: (value: string) => void
}

export function ValuePicker({
  label,
  options,
  value,
  emptyLabel = "Choose...",
  onChange,
}: ValuePickerProps) {
  const selected = options.find((option) => option.value === value)

  return (
    <OptionPicker
      label={label}
      placeholder="Search..."
      options={options}
      selected={[value]}
      onChange={([next]) => next && onChange(next)}
    >
      {selected?.icon}
      <span className="truncate">{selected?.label ?? emptyLabel}</span>
    </OptionPicker>
  )
}
