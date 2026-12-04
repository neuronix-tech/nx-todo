import { useRef, useState } from "react"

import { cn } from "@/lib/utils"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface TruncatedTextProps {
  text: string
  className?: string
}

function isTruncated(element: HTMLElement) {
  return (
    element.scrollWidth > element.clientWidth ||
    element.scrollHeight > element.clientHeight
  )
}

export function TruncatedText({ text, className }: TruncatedTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [isOpen, setOpen] = useState(false)

  function handleOpenChange(next: boolean) {
    setOpen(next && ref.current !== null && isTruncated(ref.current))
  }

  return (
    <Tooltip
      disableHoverablePopup
      open={isOpen}
      onOpenChange={handleOpenChange}
    >
      <TooltipTrigger
        render={
          <span ref={ref} className={cn("min-w-0 truncate", className)} />
        }
      >
        {text}
      </TooltipTrigger>
      <TooltipContent side="bottom">{text}</TooltipContent>
    </Tooltip>
  )
}
