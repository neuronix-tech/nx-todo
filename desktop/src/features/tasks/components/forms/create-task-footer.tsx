import { useCreateTaskStore } from "@/features/tasks/store/create-task-store"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"

export function CreateTaskFooter({ isCreating }: { isCreating: boolean }) {
  const createMore = useCreateTaskStore((state) => state.createMore)
  const setCreateMore = useCreateTaskStore((state) => state.setCreateMore)

  return (
    <div className="flex items-center justify-end gap-4 border-t px-4 py-3">
      <Hint label="Keep the form open after creating" shortcut="⌘⇧↵">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
          <Switch
            size="sm"
            checked={createMore}
            onCheckedChange={setCreateMore}
          />
          Create more
        </label>
      </Hint>
      <Button type="submit" isLoading={isCreating}>
        Create task
        <Kbd className="bg-primary-foreground/15 text-primary-foreground">
          ⌘↵
        </Kbd>
      </Button>
    </div>
  )
}
