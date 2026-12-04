import type { PointerEvent } from "react"

import { useSidebarStore } from "@/features/navigation/store/sidebar-store"

export function SidebarResizer() {
  const setWidth = useSidebarStore((state) => state.setWidth)
  const setResizing = useSidebarStore((state) => state.setResizing)

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setResizing(true)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      setWidth(event.clientX)
    }
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onLostPointerCapture={() => setResizing(false)}
      className="absolute inset-y-0 -right-1 z-20 w-2 cursor-col-resize after:absolute after:inset-y-0 after:left-1/2 after:w-px hover:after:bg-ring"
    />
  )
}
