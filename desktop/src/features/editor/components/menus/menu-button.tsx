import { Hint } from "@/components/feedback/hint"
import { Toggle } from "@/components/ui/toggle"
import type { Icon } from "@tabler/icons-react"

interface MenuButtonProps {
  label: string
  shortcut?: string
  icon: Icon
  isActive?: boolean
  onPress: () => void
}

export function MenuButton({
  label,
  shortcut,
  icon: ButtonIcon,
  isActive = false,
  onPress,
}: MenuButtonProps) {
  return (
    <Hint label={label} shortcut={shortcut}>
      <Toggle
        size="sm"
        aria-label={label}
        pressed={isActive}
        className="px-1"
        onMouseDown={(event) => event.preventDefault()}
        onPressedChange={onPress}
      >
        <ButtonIcon className="size-3.5" />
      </Toggle>
    </Hint>
  )
}
