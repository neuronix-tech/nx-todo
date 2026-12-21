import type { ReactNode } from "react"

interface TaskPropertyProps {
  label: string
  children: ReactNode
}

export function TaskProperty({ label, children }: TaskPropertyProps) {
  return (
    <div className="flex min-h-7 items-center gap-3">
      <span className="flex h-7 w-20 shrink-0 items-center self-start text-xs text-muted-foreground">
        {label}
      </span>
      <div className="flex min-w-0 flex-1 py-0.5">{children}</div>
    </div>
  )
}
