import type { ReactNode } from "react"

interface TaskSectionProps {
  title: string
  actions?: ReactNode
  children: ReactNode
}

export function TaskSection({ title, actions, children }: TaskSectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <header className="flex h-6 items-center justify-between">
        <h3 className="text-xs font-medium">{title}</h3>
        {actions}
      </header>
      {children}
    </section>
  )
}
