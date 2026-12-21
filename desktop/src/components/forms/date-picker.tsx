import type { ReactNode } from "react"

import { DateOptionList } from "@/components/forms/date-option-list"
import { PickerPopover } from "@/components/forms/picker-popover"

interface DatePickerProps {
  label: string
  value: string | null
  noneLabel?: string
  variant?: "outline" | "ghost"
  className?: string
  children: ReactNode
  onChange: (value: string | null) => void
}

export function DatePicker({
  label,
  value,
  noneLabel,
  variant,
  className,
  children,
  onChange,
}: DatePickerProps) {
  return (
    <PickerPopover
      label={label}
      variant={variant}
      className={className}
      contentClassName="w-auto"
      renderContent={({ initialSearch, close }) => (
        <DateOptionList
          value={value}
          placeholder="Choose a day..."
          noneLabel={value ? noneLabel : undefined}
          initialSearch={initialSearch}
          onSelect={(next) => {
            onChange(next)
            close()
          }}
        />
      )}
    >
      {children}
    </PickerPopover>
  )
}
