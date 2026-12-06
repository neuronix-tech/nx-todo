import type { ReactNode } from "react"

import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  toast,
  useToastManager,
} from "@/components/ui/toast"
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconCircleCheck,
  IconDownload,
} from "@tabler/icons-react"

const ICONS = {
  success: { Icon: IconCircleCheck, color: toneClasses("emerald").text },
  warning: { Icon: IconAlertTriangle, color: toneClasses("amber").text },
  error: { Icon: IconAlertOctagon, color: "text-destructive" },
  update: { Icon: IconDownload, color: toneClasses("blue").text },
}

function isIconType(type: string | undefined): type is keyof typeof ICONS {
  return type !== undefined && type in ICONS
}

function ToastList() {
  const { toasts } = useToastManager()

  return toasts.map((item) => {
    const icon = isIconType(item.type) ? ICONS[item.type] : null
    return (
      <Toast key={item.id} toast={item}>
        <ToastContent className="items-start gap-3 p-3">
          {icon && (
            <span
              className={cn(
                "flex h-[1lh] shrink-0 items-center text-sm [&_svg]:size-4",
                icon.color
              )}
            >
              <icon.Icon aria-hidden="true" />
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <ToastTitle />
            <ToastDescription />
            <div className="mt-1.5 flex empty:hidden">
              <ToastAction />
            </div>
          </div>
          <div className="flex h-[1lh] shrink-0 items-center text-sm">
            <ToastClose />
          </div>
        </ToastContent>
      </Toast>
    )
  })
}

export function AppToaster({ children }: { children: ReactNode }) {
  return (
    <ToastProvider toastManager={toast}>
      {children}
      <ToastPortal>
        <ToastViewport aria-label="Notifications">
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}
