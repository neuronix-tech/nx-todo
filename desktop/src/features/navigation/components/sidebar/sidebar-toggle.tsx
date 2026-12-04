import { keepFocus } from "@/lib/pointer/keep-focus"

import { Hint } from "@/components/feedback/hint"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SidebarToggle() {
  return (
    <div className="fixed top-2 left-20 z-20 flex">
      <Hint label="Toggle sidebar" shortcut="[">
        <SidebarTrigger aria-label="Toggle sidebar" onMouseDown={keepFocus} />
      </Hint>
    </div>
  )
}
