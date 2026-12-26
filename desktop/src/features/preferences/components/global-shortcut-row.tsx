import type { GlobalShortcutOption } from "@/features/preferences/constants/global-shortcuts"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { recordGlobalShortcut } from "@/features/preferences/services/record-global-shortcut"
import { saveGlobalShortcut } from "@/features/preferences/services/save-global-shortcut"
import { readShortcut } from "@/features/preferences/utils/read-shortcut"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { SettingRow } from "@/components/data-display/setting-rows"
import { successToast } from "@/components/feedback/form-toast"
import { ShortcutRecorder } from "@/features/shortcuts/components/shortcut-recorder"

interface GlobalShortcutRowProps {
  option: GlobalShortcutOption
}

export function GlobalShortcutRow({ option }: GlobalShortcutRowProps) {
  const { shortcut, preference, label, hint } = option
  const { data: preferences } = usePreferences()
  const { mutate: save } = useDesktopMutation(saveGlobalShortcut, {
    onSuccess: () => successToast("Shortcut saved."),
  })

  function handleRecord(keys: string) {
    save({ shortcut, keys })
  }

  return (
    <SettingRow
      label={label}
      hint={hint}
      control={
        <ShortcutRecorder
          label={label}
          keys={preferences?.[preference] ?? ""}
          readKeys={readShortcut}
          onRecord={handleRecord}
          listenOutside={recordGlobalShortcut}
        />
      }
    />
  )
}
