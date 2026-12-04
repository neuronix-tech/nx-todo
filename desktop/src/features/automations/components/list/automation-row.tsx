import { useValueOptions } from "@/features/automations/hooks/use-value-options"
import { saveAutomation } from "@/features/automations/services/save-automation"
import { useAutomationDialogStore } from "@/features/automations/store/automation-dialog-store"
import { describeAutomation } from "@/features/automations/utils/describe-automation"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Automation } from "@/types/bindings/automations"

import { TruncatedText } from "@/components/data-display/truncated-text"
import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { IconPencil, IconTrash } from "@tabler/icons-react"

export function AutomationRow({ automation }: { automation: Automation }) {
  const options = useValueOptions()
  const { openEdit, openDelete } = useAutomationDialogStore()
  const { mutate } = useDesktopMutation((isEnabled: boolean) =>
    saveAutomation(automation.id, { ...automation, isEnabled })
  )

  return (
    <li className="flex items-center gap-4 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <TruncatedText text={automation.name} className="text-xs font-medium" />
        <TruncatedText
          text={describeAutomation(automation, options)}
          className="text-xs text-muted-foreground"
        />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Hint label="Edit automation">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit automation"
            onClick={() => openEdit(automation)}
          >
            <IconPencil />
          </Button>
        </Hint>
        <Hint label="Delete automation">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete automation"
            onClick={() => openDelete(automation)}
          >
            <IconTrash />
          </Button>
        </Hint>
      </div>
      <Switch
        aria-label={`Run ${automation.name}`}
        checked={automation.isEnabled}
        onCheckedChange={(isEnabled) => mutate(isEnabled)}
      />
    </li>
  )
}
