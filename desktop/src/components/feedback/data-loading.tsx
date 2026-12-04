import type { ReactNode } from "react"

import { useDelayedFlag } from "@/hooks/dom/use-delayed-flag"
import { cn } from "@/lib/utils"

import { Spinner } from "@/components/ui/spinner"

interface DataLoadingProps {
  isLoading: boolean
  className?: string
  children: ReactNode
}

export function DataLoading({
  isLoading,
  className,
  children,
}: DataLoadingProps) {
  const showIndicator = useDelayedFlag(isLoading)

  if (!isLoading) return <>{children}</>
  if (!showIndicator) return null

  return (
    <div className={cn("flex items-center justify-center py-16", className)}>
      <Spinner className="size-5" />
    </div>
  )
}
