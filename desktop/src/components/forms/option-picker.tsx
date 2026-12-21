import type { ReactNode } from "react"

import { OptionList, type PickerOption } from "@/components/forms/option-list"
import { PickerPopover } from "@/components/forms/picker-popover"

interface OptionPickerProps {
  label: string
  options: PickerOption[]
  selected: string[]
  isMultiple?: boolean
  placeholder: string
  createLabel?: string
  variant?: "outline" | "ghost"
  className?: string
  children: ReactNode
  onChange: (selected: string[]) => void
  onCreate?: (name: string) => void
}

export function OptionPicker({
  label,
  options,
  selected,
  isMultiple = false,
  placeholder,
  createLabel,
  variant,
  className,
  children,
  onChange,
  onCreate,
}: OptionPickerProps) {
  function toggle(value: string) {
    onChange(
      selected.includes(value)
        ? selected.filter((current) => current !== value)
        : [...selected, value]
    )
  }

  return (
    <PickerPopover
      label={label}
      variant={variant}
      className={className}
      renderContent={({ initialSearch, close }) => (
        <OptionList
          options={options}
          selected={selected}
          isMultiple={isMultiple}
          placeholder={placeholder}
          initialSearch={initialSearch}
          createLabel={createLabel}
          onSelect={(value) => {
            if (isMultiple) {
              toggle(value)
              return
            }
            onChange([value])
            close()
          }}
          onCreate={onCreate}
        />
      )}
    >
      {children}
    </PickerPopover>
  )
}
