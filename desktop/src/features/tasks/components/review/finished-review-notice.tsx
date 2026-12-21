import { usePreferences } from "@/features/preferences/queries/use-preferences"
import { closeFinishedReview } from "@/features/preferences/services/close-finished-review"
import { useReviewFinished } from "@/features/tasks/hooks/selection/use-review-finished"
import { useTasks } from "@/features/tasks/queries/use-tasks"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import { countOf } from "@/lib/format/count-of"

import { Hint } from "@/components/feedback/hint"
import { Button } from "@/components/ui/button"
import { IconX } from "@tabler/icons-react"

export function FinishedReviewNotice() {
  const { data: preferences } = usePreferences()
  const { data: tasks = [] } = useTasks()
  const review = useReviewFinished()
  const { mutate: close } = useDesktopMutation(closeFinishedReview)
  const count = tasks.filter(({ finishedWork }) => finishedWork).length

  if (!preferences?.hasFinishedReview || count === 0) return null

  function handleReview() {
    review()
    close()
  }

  return (
    <div
      role="status"
      className="flex h-full shrink-0 items-center gap-2 border-l px-3 text-xs"
    >
      <span className="font-medium whitespace-nowrap">
        {countOf(count, "merged tasks")} with a deleted worktree
      </span>
      <Hint label="Select them all to mark them done">
        <Button size="sm" variant="outline" onClick={handleReview}>
          Review
        </Button>
      </Hint>
      <Hint label="Hide this message">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Hide this message"
          onClick={() => close()}
        >
          <IconX />
        </Button>
      </Hint>
    </div>
  )
}
