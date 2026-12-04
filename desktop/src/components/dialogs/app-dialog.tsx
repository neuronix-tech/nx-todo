import { useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type AppDialogSize =
  "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl"

interface AppDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children?: ReactNode
  size?: AppDialogSize
  preventEscapeClose?: boolean
  contentClassName?: string
}

const SIZE_CLASSES: Record<AppDialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
  "5xl": "sm:max-w-5xl",
  "6xl": "sm:max-w-6xl",
  "7xl": "sm:max-w-7xl",
}

function AppDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  size = "md",
  preventEscapeClose = false,
  contentClassName,
}: AppDialogProps) {
  const [shown, setShown] = useState({ title, description, children })
  if (
    isOpen &&
    (shown.title !== title ||
      shown.description !== description ||
      shown.children !== children)
  ) {
    setShown({ title, description, children })
  }
  const view = isOpen ? { title, description, children } : shown

  const hasHeader = Boolean(view.title)
  const hasDescription = hasHeader && Boolean(view.description)
  const hasBody =
    view.children !== undefined &&
    view.children !== null &&
    view.children !== false

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next, eventDetails) => {
        if (!next && preventEscapeClose && eventDetails.reason === "escape-key")
          return
        onOpenChange(next)
      }}
    >
      <DialogContent
        className={cn(
          "flex max-h-[min(95vh,800px)] w-full flex-col gap-0 p-0",
          SIZE_CLASSES[size],
          contentClassName
        )}
      >
        {hasHeader && (
          <DialogHeader
            className={cn("shrink-0 px-4 pt-4", hasBody ? "pb-2" : "pb-4")}
          >
            <DialogTitle>{view.title}</DialogTitle>
            {hasDescription && (
              <DialogDescription>{view.description}</DialogDescription>
            )}
          </DialogHeader>
        )}

        {hasBody && (
          <div className="flex min-h-0 flex-1 flex-col">{view.children}</div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function AppDialogFooter({ children }: { children: ReactNode }) {
  return (
    <DialogFooter className="mt-2 shrink-0 border-t px-4 py-3">
      {children}
    </DialogFooter>
  )
}

export { AppDialog, AppDialogFooter }
