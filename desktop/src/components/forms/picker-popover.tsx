import { useState, type KeyboardEvent, type ReactNode } from "react"
import type { PopoverRootChangeEventDetails } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

import { DropdownChevron } from "@/components/forms/dropdown-chevron"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface PickerContentProps {
  initialSearch: string
  close: () => void
}

interface PickerPopoverProps {
  label: string
  variant?: "outline" | "ghost"
  className?: string
  contentClassName?: string
  children: ReactNode
  onTrigger?: (trigger: HTMLButtonElement | null) => void
  renderContent: (props: PickerContentProps) => ReactNode
}

export function PickerPopover({
  label,
  variant = "outline",
  className,
  contentClassName,
  children,
  onTrigger,
  renderContent,
}: PickerPopoverProps) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  const [isOpen, setOpen] = useState(false)
  const [opening, setOpening] = useState(0)
  const [initialSearch, setInitialSearch] = useState("")

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) setOpening(opening + 1)
    else setInitialSearch("")
  }

  function handleRootChange(
    next: boolean,
    { reason }: PopoverRootChangeEventDetails
  ) {
    handleOpenChange(next)
    if (!next && reason === "escape-key") {
      trigger?.focus()
      requestAnimationFrame(() => trigger?.focus())
    }
  }

  function keepTrigger(node: HTMLButtonElement | null) {
    setTrigger(node)
    onTrigger?.(node)
  }

  function close() {
    handleOpenChange(false)
    trigger?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (isOpen || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.currentTarget.closest("[data-closed]")) return
    if (event.key === "ArrowDown") {
      event.preventDefault()
      handleOpenChange(true)
    } else if (event.key.length === 1 && event.key !== " ") {
      event.preventDefault()
      setInitialSearch(event.key)
      handleOpenChange(true)
    }
  }

  function ignoreHeldEnter(event: KeyboardEvent) {
    if (event.key !== "Enter" || !event.repeat) return
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <Popover open={isOpen} onOpenChange={handleRootChange}>
      <PopoverTrigger
        render={
          <Button
            ref={keepTrigger}
            type="button"
            variant={variant}
            size="sm"
            aria-label={label}
            className={cn(
              "max-w-full min-w-0",
              variant === "outline" && "justify-start",
              className
            )}
            onKeyDown={handleKeyDown}
            onKeyDownCapture={ignoreHeldEnter}
          />
        }
      >
        {children}
        {variant === "outline" && <DropdownChevron />}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn("w-60 p-0", contentClassName)}
        onKeyDownCapture={ignoreHeldEnter}
      >
        <div key={opening}>{renderContent({ initialSearch, close })}</div>
      </PopoverContent>
    </Popover>
  )
}
