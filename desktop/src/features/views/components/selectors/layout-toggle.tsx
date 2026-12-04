import { useViewStore } from "@/features/views/store/view-store"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconLayoutKanban, IconList } from "@tabler/icons-react"

export function LayoutToggle() {
  const layout = useViewStore((state) => state.layout)
  const setLayout = useViewStore((state) => state.setLayout)
  const isBoard = layout === "board"
  const label = isBoard ? "Show as list" : "Show as board"

  return (
    <Hint label={label} shortcut="V">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        className="text-muted-foreground"
        onClick={() => setLayout(isBoard ? "list" : "board")}
      >
        {isBoard ? <IconList /> : <IconLayoutKanban />}
      </Button>
    </Hint>
  )
}
