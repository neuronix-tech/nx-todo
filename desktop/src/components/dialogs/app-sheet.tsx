import { useEffect, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { IconArrowDown, IconArrowUp, IconX } from "@tabler/icons-react"

type AppSheetSide = "right" | "left"

type AppSheetSize =
  "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl"

interface AppSheetNavigation {
  index: number
  total: number
  onPrevious: () => void
  onNext: () => void
  previousLabel?: string
  nextLabel?: string
}

interface AppSheetProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  children?: ReactNode
  side?: AppSheetSide
  size?: AppSheetSize
  preventEscapeClose?: boolean
  contentClassName?: string
  navigation?: AppSheetNavigation
  navigationLeading?: ReactNode
  navigationActions?: ReactNode
}

const SIZE_CLASSES: Record<AppSheetSize, string> = {
  sm: "data-[side=right]:sm:max-w-sm data-[side=left]:sm:max-w-sm",
  md: "data-[side=right]:sm:max-w-md data-[side=left]:sm:max-w-md",
  lg: "data-[side=right]:sm:max-w-lg data-[side=left]:sm:max-w-lg",
  xl: "data-[side=right]:sm:max-w-xl data-[side=left]:sm:max-w-xl",
  "2xl": "data-[side=right]:sm:max-w-2xl data-[side=left]:sm:max-w-2xl",
  "3xl": "data-[side=right]:sm:max-w-3xl data-[side=left]:sm:max-w-3xl",
  "4xl": "data-[side=right]:sm:max-w-4xl data-[side=left]:sm:max-w-4xl",
  "5xl": "data-[side=right]:sm:max-w-5xl data-[side=left]:sm:max-w-5xl",
  "6xl": "data-[side=right]:sm:max-w-6xl data-[side=left]:sm:max-w-6xl",
  "7xl": "data-[side=right]:sm:max-w-7xl data-[side=left]:sm:max-w-7xl",
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function AppSheetStepper({ navigation }: { navigation: AppSheetNavigation }) {
  const {
    index,
    total,
    onPrevious,
    onNext,
    previousLabel = "Previous task",
    nextLabel = "Next task",
  } = navigation
  const canPrevious = index > 0
  const canNext = index < total - 1

  const latest = useRef({ canPrevious, canNext, onPrevious, onNext })
  useEffect(() => {
    latest.current = { canPrevious, canNext, onPrevious, onNext }
  })

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey)
        return
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
      if (isEditableTarget(event.target)) return
      event.preventDefault()
      const current = latest.current
      if (event.key === "ArrowUp" && current.canPrevious) current.onPrevious()
      if (event.key === "ArrowDown" && current.canNext) current.onNext()
    }
    window.addEventListener("keydown", handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true })
  }, [])

  return (
    <>
      <span className="px-1.5 text-muted-foreground tabular-nums">
        {index + 1} / {total}
      </span>
      <Tooltip disableHoverablePopup>
        <TooltipTrigger render={<span />}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={previousLabel}
            disabled={!canPrevious}
            onClick={onPrevious}
          >
            <IconArrowUp />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="flex items-center gap-1.5">
          {canPrevious ? (
            <>
              {previousLabel}
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>↑</Kbd>
              </KbdGroup>
            </>
          ) : (
            "This is the first task."
          )}
        </TooltipContent>
      </Tooltip>
      <Tooltip disableHoverablePopup>
        <TooltipTrigger render={<span />}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={nextLabel}
            disabled={!canNext}
            onClick={onNext}
          >
            <IconArrowDown />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="flex items-center gap-1.5">
          {canNext ? (
            <>
              {nextLabel}
              <KbdGroup>
                <Kbd>⌘</Kbd>
                <Kbd>↓</Kbd>
              </KbdGroup>
            </>
          ) : (
            "This is the last task."
          )}
        </TooltipContent>
      </Tooltip>
    </>
  )
}

function AppSheetNavigationBar({
  navigation,
  leading,
  actions,
}: {
  navigation?: AppSheetNavigation
  leading?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-5 px-3">
      <div className="flex min-w-0 items-center pl-1">{leading}</div>
      <div className="flex shrink-0 items-center gap-1">
        {navigation && <AppSheetStepper navigation={navigation} />}
        {actions}
        <Tooltip disableHoverablePopup>
          <TooltipTrigger
            render={
              <SheetClose
                render={
                  <Button variant="ghost" size="icon-sm" aria-label="Close" />
                }
              />
            }
          >
            <IconX />
          </TooltipTrigger>
          <TooltipContent side="bottom">Close</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

function AppSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  side = "right",
  size = "md",
  preventEscapeClose = false,
  contentClassName,
  navigation,
  navigationLeading,
  navigationActions,
}: AppSheetProps) {
  const hasBar = Boolean(navigation || navigationLeading || navigationActions)
  const popupRef = useRef<HTMLDivElement>(null)
  const hasHeader = Boolean(title)
  const hasDescription = hasHeader && Boolean(description)
  const hasBody =
    children !== undefined && children !== null && children !== false

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(next, eventDetails) => {
        if (!next && preventEscapeClose && eventDetails.reason === "escape-key")
          return
        onOpenChange(next)
      }}
    >
      <SheetContent
        side={side}
        showCloseButton={!hasBar}
        ref={popupRef}
        initialFocus={hasBar ? popupRef : undefined}
        className={cn(
          SIZE_CLASSES[size],
          hasBar && "outline-none",
          contentClassName
        )}
      >
        {hasBar && (
          <AppSheetNavigationBar
            navigation={navigation}
            leading={navigationLeading}
            actions={navigationActions}
          />
        )}

        {hasHeader && (
          <SheetHeader
            className={cn(
              "shrink-0 gap-1 px-4 pt-4 pr-12",
              hasBody ? "pb-2" : "pb-4"
            )}
          >
            <SheetTitle>{title}</SheetTitle>
            {hasDescription && (
              <SheetDescription>{description}</SheetDescription>
            )}
          </SheetHeader>
        )}

        {hasBody && (
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function AppSheetFooter({ children }: { children: ReactNode }) {
  return (
    <SheetFooter className="mt-0 shrink-0 flex-row justify-end gap-2 border-t px-4 py-3">
      {children}
    </SheetFooter>
  )
}

export { AppSheet, AppSheetFooter }
export type { AppSheetNavigation }
