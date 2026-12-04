import type { ReactNode } from "react"

import { DataProvider } from "@/providers/data-provider"
import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"

const TOOLTIP_DELAY_MS = 600

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <DataProvider>
      <TooltipProvider delay={TOOLTIP_DELAY_MS}>
        <Toaster>{children}</Toaster>
      </TooltipProvider>
    </DataProvider>
  )
}
