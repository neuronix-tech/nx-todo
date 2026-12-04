import type { ReactNode } from "react"
import { useLocation, useNavigate } from "react-router"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

interface SidebarFilterProps {
  icon: ReactNode
  label: string
  count: number
  isActive: boolean
  onSelect: () => void
}

export function SidebarFilter({
  icon,
  label,
  count,
  isActive,
  onSelect,
}: SidebarFilterProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  function handleClick() {
    void navigate("/")
    onSelect()
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        size="sm"
        isActive={isActive && pathname === "/"}
        aria-pressed={isActive}
        onClick={handleClick}
      >
        <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5!">
          {icon}
        </span>
        <TruncatedText text={label} />
        <span className="ml-auto shrink-0 text-[0.6875rem] text-muted-foreground tabular-nums">
          {count}
        </span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
