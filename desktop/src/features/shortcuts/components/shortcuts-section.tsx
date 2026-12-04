import { useShortcutStore } from "@/features/shortcuts/store/shortcut-store"

import { PageSection } from "@/components/layout/page-section"
import { Button } from "@/components/ui/button"
import { ShortcutsCard } from "@/features/shortcuts/components/shortcuts-card"

export function ShortcutsSection() {
  const { custom, resetShortcuts } = useShortcutStore()
  const hasChanges = Object.keys(custom).length > 0

  return (
    <PageSection
      title="Keyboard"
      description="To change a shortcut, click it and press the new keys."
      actions={
        hasChanges && (
          <Button variant="outline" size="sm" onClick={resetShortcuts}>
            Reset
          </Button>
        )
      }
    >
      <ShortcutsCard />
    </PageSection>
  )
}
