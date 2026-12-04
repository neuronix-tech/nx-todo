import { Fragment, useRef, type ReactNode } from "react"
import { Link } from "react-router"

import { useEscapeTo } from "@/hooks/dom/use-escape-to"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface PageBreadcrumb {
  label: string
  href: string
}

interface PageContainerProps {
  title: string
  detail?: ReactNode
  actions?: ReactNode
  breadcrumbs?: PageBreadcrumb[]
  children: ReactNode
}

export function PageContainer({
  title,
  detail,
  actions,
  breadcrumbs = [],
  children,
}: PageContainerProps) {
  const page = useRef<HTMLDivElement>(null)
  useEscapeTo(page, breadcrumbs.at(-1)?.href)

  return (
    <div ref={page} className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-10 shrink-0 items-center justify-between gap-4 border-b pr-2 pl-4">
        <div className="flex min-w-0 items-center gap-2">
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap text-sm">
              {breadcrumbs.map((crumb) => (
                <Fragment key={crumb.href}>
                  <BreadcrumbItem className="min-w-0">
                    <BreadcrumbLink
                      className="truncate"
                      render={<Link to={crumb.href} />}
                    >
                      {crumb.label}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              ))}
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate font-medium">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          {detail}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </header>
      {children}
    </div>
  )
}
