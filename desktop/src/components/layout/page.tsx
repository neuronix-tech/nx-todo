import { Fragment, useRef, type ReactNode } from "react"
import { Link } from "react-router"

import { useEscapeTo } from "@/hooks/dom/use-escape-to"

import {
  PageSearch,
  type PageSearchProps,
} from "@/components/layout/page-search"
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

interface PageProps {
  name: string
  breadcrumbs?: PageBreadcrumb[]
  search?: PageSearchProps
  detail?: ReactNode
  actions?: ReactNode
  toolbar?: ReactNode
  children: ReactNode
}

export function Page({
  name,
  breadcrumbs = [],
  search,
  detail,
  actions,
  toolbar,
  children,
}: PageProps) {
  const page = useRef<HTMLDivElement>(null)
  useEscapeTo(page, breadcrumbs.at(-1)?.href)

  return (
    <div
      ref={page}
      role="region"
      aria-label={name}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex h-11 shrink-0 items-center gap-3 px-3">
        {breadcrumbs.length > 0 && (
          <Breadcrumb className="min-w-0 lg:max-w-72 lg:shrink-0">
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
                  {name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        )}
        {search && <PageSearch {...search} />}
        {detail}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </div>
      </div>
      {toolbar && (
        <div
          role="toolbar"
          aria-label="View"
          className="flex h-10 shrink-0 items-center gap-2 border-y px-3"
        >
          {toolbar}
        </div>
      )}
      {children}
    </div>
  )
}
