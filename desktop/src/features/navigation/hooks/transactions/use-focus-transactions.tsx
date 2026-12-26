import { showFocusList } from "@/features/focus/services/show-focus-list"
import type { GlobalTransaction } from "@/features/navigation/types/transaction"
import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"

import { IconFocus2 } from "@tabler/icons-react"

export function useFocusTransactions(): GlobalTransaction[] {
  const { data: preferences } = usePreferences()
  const { mutate: show } = useDesktopMutation(showFocusList)

  return [
    {
      code: "FO00",
      title: "Focus list",
      area: "Focus",
      keywords: "notes note write now current working on",
      icon: <IconFocus2 />,
      globalKeys: preferences?.focusShortcut,
      run: () => show(),
    },
  ]
}
