import { useNavigate } from "react-router"

import { useGlobalTransactions } from "@/features/navigation/hooks/use-global-transactions"
import { useTaskTransactions } from "@/features/navigation/hooks/use-task-transactions"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useViews } from "@/features/views/queries/use-views"

import { IconFolder, IconStack2 } from "@tabler/icons-react"

interface RootEntriesOptions {
  hasTask: boolean
  onEnter: (scope: PaletteScope) => void
  onRun: (action: () => void) => void
}

export function useRootEntries({
  hasTask,
  onEnter,
  onRun,
}: RootEntriesOptions) {
  const globalTransactions = useGlobalTransactions()
  const taskTransactions = useTaskTransactions()
  const { data: projects = [] } = useProjects()
  const { data: views = [] } = useViews()
  const navigate = useNavigate()

  const transactions: PaletteEntry[] = [
    ...globalTransactions.map((transaction) => ({
      ...transaction,
      select: () => onRun(transaction.run),
    })),
    ...(hasTask ? [] : taskTransactions).map((transaction) => ({
      ...transaction,
      select: () => onEnter({ kind: "pickTask", transaction }),
    })),
  ].map(({ icon, title, area, code, shortcut, select }) => ({
    id: `transaction ${code}`,
    group: "Transactions",
    icon,
    title,
    context: area,
    code,
    shortcut,
    select,
  }))

  const places: PaletteEntry[] = [
    ...projects.map((project) => ({
      id: `project ${project.id}`,
      group: "Go to",
      icon: <IconFolder />,
      title: project.name,
      context: "Project page",
      select: () => onRun(() => void navigate(`/projects/${project.id}`)),
    })),
    ...views.map((view) => ({
      id: `view ${view.id}`,
      group: "Go to",
      icon: <IconStack2 />,
      title: view.name,
      context: "View",
      select: () => onRun(() => void navigate(`/views/${view.id}`)),
    })),
  ]

  return { transactions, places }
}
