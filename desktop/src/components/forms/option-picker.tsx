import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { OptionList, type PickerOption } from "@/components/forms/option-list"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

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
  variant = "outline",
  className,
  children,
  onChange,
  onCreate,
}: OptionPickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setOpen] = useState(false)
  const [opening, setOpening] = useState(0)
  const [initialSearch, setInitialSearch] = useState("")

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) setOpening(opening + 1)
    else setInitialSearch("")
  }

  function handleSelect(value: string) {
    if (!isMultiple) {
      onChange([value])
      handleOpenChange(false)
      triggerRef.current?.focus()
      return
    }
    onChange(
      selected.includes(value)
        ? selected.filter((current) => current !== value)
        : [...selected, value]
    )
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (isOpen || event.metaKey || event.ctrlKey || event.altKey) return
    const form = event.currentTarget.form
    if (event.key === "Enter" && form) {
      event.preventDefault()
      form.requestSubmit()
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      handleOpenChange(true)
    } else if (event.key.length === 1 && event.key !== " ") {
      event.preventDefault()
      setInitialSearch(event.key)
      handleOpenChange(true)
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            ref={triggerRef}
            type="button"
            variant={variant}
            size="sm"
            aria-label={label}
            className={cn("max-w-full min-w-0", className)}
            onKeyDown={handleKeyDown}
          />
        }
      >
        {children}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 p-0">
        <OptionList
          key={opening}
          options={options}
          selected={selected}
          placeholder={placeholder}
          initialSearch={initialSearch}
          createLabel={createLabel}
          onSelect={handleSelect}
          onCreate={onCreate}
        />
      </PopoverContent>
    </Popover>
  )
}
