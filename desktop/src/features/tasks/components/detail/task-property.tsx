import type { ReactNode } from "react"

interface TaskPropertyProps {
  label: string
  children: ReactNode
}

export function TaskProperty({ label, children }: TaskPropertyProps) {
  return (
    <div className="flex min-h-7 items-center gap-3">
      <span className="w-20 shrink-0 text-xs text-muted-foreground">
        {label}
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
