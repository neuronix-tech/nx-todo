import type { ReactElement, ReactNode } from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ListHintItem {
  id: string
  icon: ReactNode
  label: string
  detail: string
}

interface ListHintProps {
  title: string
  items: ListHintItem[]
  children: ReactElement<Record<string, unknown>>
}

export function ListHint({ title, items, children }: ListHintProps) {
  return (
    <Tooltip disableHoverablePopup>
      <TooltipTrigger render={children} />
      <TooltipContent
        side="bottom"
        className="max-w-sm flex-col items-start gap-2 text-left"
      >
        <p className="font-medium">{title}</p>
        {items.length > 0 && (
          <ul className="flex flex-col gap-1.5 pb-0.5">
            {items.map(({ id, icon, label, detail }) => (
              <li key={id} className="flex items-center gap-2">
                {icon}
                <span className="min-w-0 wrap-anywhere">{label}</span>
                <span className="shrink-0 opacity-60">{detail}</span>
              </li>
            ))}
          </ul>
        )}
      </TooltipContent>
    </Tooltip>
  )
}
