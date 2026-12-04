import { useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { addDays, nextMonday, parseISO } from "date-fns"

import { toDateKey } from "@/lib/format/dates"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
  label: string
  value: string | null
  variant?: "outline" | "ghost"
  className?: string
  children: ReactNode
  onChange: (value: string | null) => void
}

function presets() {
  const today = new Date()
  return [
    { label: "Today", date: today },
    { label: "Tomorrow", date: addDays(today, 1) },
    { label: "Next week", date: nextMonday(today) },
  ]
}

export function DatePicker({
  label,
  value,
  variant = "outline",
  className,
  children,
  onChange,
}: DatePickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setOpen] = useState(false)

  function choose(date: Date | undefined) {
    onChange(date ? toDateKey(date) : null)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form
    if (event.key === "Enter" && form && !isOpen) {
      event.preventDefault()
      form.requestSubmit()
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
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
      <PopoverContent align="start" className="w-auto gap-1 p-1.5">
        <div className="flex gap-1">
          {presets().map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => choose(preset.date)}
            >
              {preset.label}
            </Button>
          ))}
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => choose(undefined)}
            >
              Clear
            </Button>
          )}
        </div>
        <Calendar
          mode="single"
          selected={value ? parseISO(value) : undefined}
          defaultMonth={value ? parseISO(value) : undefined}
          onSelect={choose}
        />
      </PopoverContent>
    </Popover>
  )
}
