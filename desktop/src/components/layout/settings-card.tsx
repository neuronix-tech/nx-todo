import type { ReactNode } from "react"

import { SettingRows } from "@/components/data-display/setting-rows"

export function SettingsCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border bg-card">
      <SettingRows>{children}</SettingRows>
    </div>
  )
}
