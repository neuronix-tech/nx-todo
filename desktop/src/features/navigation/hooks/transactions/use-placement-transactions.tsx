import type { TaskTransaction } from "@/features/navigation/types/transaction"
import type { ShortcutAction } from "@/features/shortcuts/constants/shortcut-actions"
import { usePlaceTasks } from "@/features/tasks/hooks/actions/use-place-tasks"
import type { OrderMove } from "@/features/tasks/utils/place-in-order"
import {
  changeLabel,
  type CategoryChange,
} from "@/features/tasks/utils/suggest-change"
import { useStatuses } from "@/features/workflow/queries/use-statuses"

import {
  IconArrowBarToDown,
  IconArrowBarToUp,
  IconArrowDown,
  IconArrowUp,
  IconCircle,
  IconCircleCheck,
  IconCircleDotted,
  IconCircleMinus,
  type Icon,
} from "@tabler/icons-react"

interface CategoryMove {
  code: string
  change: CategoryChange
  keywords: string
  icon: Icon
}

interface OrderTransaction {
  code: string
  title: string
  move: OrderMove
  shortcut: ShortcutAction
  icon: Icon
}

const CATEGORY_MOVES: CategoryMove[] = [
  {
    code: "TA17",
    change: "markDone",
    keywords: "finish complete close",
    icon: IconCircleCheck,
  },
  {
    code: "TA18",
    change: "moveToBacklog",
    keywords: "backlog later someday",
    icon: IconCircleDotted,
  },
  {
    code: "TA19",
    change: "moveToDo",
    keywords: "to do start plan",
    icon: IconCircle,
  },
  {
    code: "TA31",
    change: "moveToInactive",
    keywords: "inactive park pause not work",
    icon: IconCircleMinus,
  },
]

const ORDER_MOVES: OrderTransaction[] = [
  {
    code: "TA25",
    title: "Move up",
    move: "up",
    shortcut: "moveUp",
    icon: IconArrowUp,
  },
  {
    code: "TA26",
    title: "Move down",
    move: "down",
    shortcut: "moveDown",
    icon: IconArrowDown,
  },
  {
    code: "TA27",
    title: "Move to the top",
    move: "top",
    shortcut: "moveToTop",
    icon: IconArrowBarToUp,
  },
  {
    code: "TA28",
    title: "Move to the bottom",
    move: "bottom",
    shortcut: "moveToBottom",
    icon: IconArrowBarToDown,
  },
]

export function usePlacementTransactions(): TaskTransaction[] {
  const { moveToCategory, moveInOrder } = usePlaceTasks()
  const { data: statuses = [] } = useStatuses()

  return [
    ...CATEGORY_MOVES.map(({ code, change, keywords, icon: MoveIcon }) => ({
      code,
      title: changeLabel(change, statuses),
      area: "Tasks",
      keywords,
      icon: <MoveIcon />,
      runOn: (tasks: Parameters<typeof moveToCategory>[0]) =>
        moveToCategory(tasks, change),
    })),
    ...ORDER_MOVES.map(({ code, title, move, shortcut, icon: MoveIcon }) => ({
      code,
      title,
      area: "Tasks",
      keywords: "order position",
      icon: <MoveIcon />,
      shortcut,
      runOn: (tasks: Parameters<typeof moveInOrder>[0]) =>
        moveInOrder(tasks, move),
    })),
  ]
}
