import { useState } from "react"

import { INTEGRATION_DETAILS } from "@/features/integrations/constants/integration-details"
import { useUnchangedCount } from "@/features/integrations/queries/use-unchanged-count"
import { removeImported } from "@/features/integrations/services/remove-imported"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"
import type { Provider } from "@/types/bindings/integrations"

import { SettingRow } from "@/components/data-display/setting-rows"
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog"
import { successToast } from "@/components/feedback/form-toast"
import { PageSection } from "@/components/layout/page-section"
import { SettingsCard } from "@/components/layout/settings-card"
import { Button } from "@/components/ui/button"

export function RemoveImported({ provider }: { provider: Provider }) {
  const { label, itemsLabel } = INTEGRATION_DETAILS[provider]
  const { data: count = 0 } = useUnchangedCount(provider)
  const [isConfirming, setConfirming] = useState(false)
  const { mutate: remove, isPending } = useDesktopMutation(removeImported, {
    onSuccess: () =>
      successToast("Tasks removed.", `Nothing changed in ${label}.`),
  })
  const tasks = countOf(count, "tasks")

  function handleConfirm() {
    setConfirming(false)
    remove(provider)
  }

  return (
    <>
      {count > 0 && (
        <PageSection title="Added tasks">
          <SettingsCard>
            <SettingRow
              label={`${tasks} you haven't changed`}
              hint={`Remove them to start over. Your ${itemsLabel} stay in ${label}.`}
              control={
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => setConfirming(true)}
                >
                  Remove {tasks}
                </Button>
              }
            />
          </SettingsCard>
        </PageSection>
      )}
      <ConfirmDialog
        isOpen={isConfirming}
        onOpenChange={setConfirming}
        title={`Remove ${tasks} from ${label}?`}
        description="Tasks you moved, planned or wrote in stay. A backup is saved first."
        confirmLabel="Remove"
        onConfirm={handleConfirm}
      />
    </>
  )
}
