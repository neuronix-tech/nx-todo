import type { ReactNode } from "react"
import { Link, useLocation } from "react-router"

import { pagePath } from "@/features/navigation/utils/page-paths"
import { toneClasses, type Tone } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

interface SidebarPageProps {
  href: string
  icon: ReactNode
  label: string
  count: number
  tone?: Tone
}

export function SidebarPage({
  href,
  icon,
  label,
  count,
  tone,
}: SidebarPageProps) {
  const path = pagePath(useLocation().pathname)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        size="sm"
        isActive={path === href}
        render={<Link to={href} />}
      >
        <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5!">
          {icon}
        </span>
        <TruncatedText text={label} />
        <span
          className={cn(
            "ml-auto shrink-0 rounded px-1 text-[0.6875rem] tabular-nums",
            tone && count > 0
              ? cn("font-semibold", toneClasses(tone).badge)
              : "text-muted-foreground"
          )}
        >
          {count}
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
