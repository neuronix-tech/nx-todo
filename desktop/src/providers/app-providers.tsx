import type { ReactNode } from "react"

import { useFileDropGuard } from "@/hooks/dom/use-file-drop-guard"
import { DataProvider } from "@/providers/data-provider"
import { AppToaster } from "@/components/feedback/app-toaster"
import { TooltipProvider } from "@/components/ui/tooltip"

const TOOLTIP_DELAY_MS = 600

export function AppProviders({ children }: { children: ReactNode }) {
  useFileDropGuard()

  return (
    <DataProvider>
      <TooltipProvider delay={TOOLTIP_DELAY_MS}>
        <AppToaster>{children}</AppToaster>
      </TooltipProvider>
    </DataProvider>
  )
}
