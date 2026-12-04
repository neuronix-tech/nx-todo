import type { ReactNode } from "react"

interface SettingRowProps {
  label: ReactNode
  hint?: string
  control: ReactNode
  children?: ReactNode
}

export function SettingRow({
  label,
  hint,
  control,
  children,
}: SettingRowProps) {
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex items-start justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-xs/relaxed font-medium whitespace-nowrap">
            {label}
          </span>
          {hint && (
            <span className="text-xs/relaxed text-muted-foreground">
              {hint}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3">{control}</div>
      </div>
      {children}
    </div>
  )
}

export function SettingRows({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-border px-5">{children}</div>
}
