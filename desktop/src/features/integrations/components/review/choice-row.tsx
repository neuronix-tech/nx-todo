import type { KeyboardEvent, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Checkbox } from "@/components/ui/checkbox"

interface ChoiceRowProps {
  label: string
  isChosen: boolean
  onChange: (isChosen: boolean) => void
  className?: string
  children: ReactNode
}

export function ChoiceRow({
  label,
  isChosen,
  onChange,
  className,
  children,
}: ChoiceRowProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.metaKey) return
    event.preventDefault()
    onChange(!isChosen)
  }

  return (
    <label
      className={cn(
        "flex h-9 items-center gap-3 px-5 text-xs hover:bg-muted/50",
        className
      )}
    >
      <Checkbox
        aria-label={label}
        checked={isChosen}
        onCheckedChange={onChange}
        onKeyDown={handleKeyDown}
      />
      {children}
    </label>
  )
}
