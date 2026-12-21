import type { ReactNode } from "react"

import { CommandItem } from "@/components/ui/command"

interface AlarmChoiceItemProps {
  value: string
  icon: ReactNode
  label: string
  detail?: string
  isDisabled?: boolean
  onSelect: () => void
}

export function AlarmChoiceItem({
  value,
  icon,
  label,
  detail,
  isDisabled = false,
  onSelect,
}: AlarmChoiceItemProps) {
  return (
    <CommandItem
      value={value}
      disabled={isDisabled}
      onMouseDown={(event) => event.preventDefault()}
      onSelect={onSelect}
    >
      {icon}
      <span className="min-w-0 flex-1 break-words">{label}</span>
      {detail && (
        <span className="shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">
          {detail}
        </span>
      )}
    </CommandItem>
  )
}
