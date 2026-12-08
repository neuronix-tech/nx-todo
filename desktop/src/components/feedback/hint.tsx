import type { ReactElement, ReactNode } from "react"

import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface HintProps {
  label: ReactNode
  shortcut?: string
  children: ReactElement<Record<string, unknown>>
}

export function Hint({ label, shortcut, children }: HintProps) {
  return (
    <Tooltip disableHoverablePopup>
      <TooltipTrigger render={children} />
      <TooltipContent side="bottom">
        {label}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}
