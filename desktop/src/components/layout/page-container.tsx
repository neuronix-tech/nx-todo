import { Fragment, type ReactNode } from "react"
import { Link } from "react-router"

import { cn } from "@/lib/utils"

import { Hint } from "@/components/feedback/hint"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"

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
  const { state } = useSidebar()

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header
        data-tauri-drag-region
        className={cn(
          "flex h-10 shrink-0 items-center justify-between gap-4 border-b px-2",
          state === "collapsed" && "pl-21"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Hint label="Toggle sidebar" shortcut="[">
            <SidebarTrigger size="icon" />
          </Hint>
          <Separator
            orientation="vertical"
            className="mx-0.5 data-vertical:h-4 data-vertical:self-center"
          />
          <Breadcrumb>
            <BreadcrumbList className="flex-nowrap text-sm">
              {breadcrumbs.map((crumb) => (
                <Fragment key={crumb.href}>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to={crumb.href} />}>
                      {crumb.label}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              ))}
              <BreadcrumbItem>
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
