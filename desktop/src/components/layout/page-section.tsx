import { useState, type ReactNode } from "react"
import { useLocation } from "react-router"

import { useRememberedScroll } from "@/hooks/dom/use-remembered-scroll"

interface PageSectionProps {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

function PageContent({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)
  useRememberedScroll(scroller, `page:${pathname}`)

  return (
    <div ref={setScroller} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 pt-6 pb-12">
        {children}
      </div>
    </div>
  )
}

function PageSection({
  title,
  description,
  actions,
  children,
}: PageSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <header className="flex items-start justify-between gap-6">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-medium">{title}</h2>
          {description && (
            <p className="text-xs/relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actions}
      </header>
      {children}
    </section>
  )
}

export { PageContent, PageSection }
