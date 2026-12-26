import { useNavigate } from "react-router"

import { useAutomations } from "@/features/automations/queries/use-automations"
import { saveAutomation } from "@/features/automations/services/save-automation"
import { useTaskListPage } from "@/features/navigation/hooks/use-task-list-page"
import { useGlobalTransactions } from "@/features/navigation/hooks/transactions/use-global-transactions"
import { useTaskTransactions } from "@/features/navigation/hooks/transactions/use-task-transactions"
import type { PaletteEntry } from "@/features/navigation/types/palette-entry"
import type { PaletteScope } from "@/features/navigation/types/palette-scope"
import { useProjects } from "@/features/projects/queries/use-projects"
import { useFilterOptions } from "@/features/views/hooks/use-filter-options"
import { useViews } from "@/features/views/queries/use-views"
import { useDesktopMutation } from "@/hooks/data/use-desktop-mutation"
import type { Automation } from "@/types/bindings/automations"

import { ProjectIcon } from "@/features/projects/components/badges/project-icon"
import { IconBolt, IconStack2 } from "@tabler/icons-react"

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
  const filters = useFilterOptions()
  const { path } = useTaskListPage()
  const { data: automations = [] } = useAutomations()
  const { mutate: toggleAutomation } = useDesktopMutation(
    (automation: Automation) =>
      saveAutomation(automation.id, {
        ...automation,
        isEnabled: !automation.isEnabled,
      })
  )
  const navigate = useNavigate()

  const transactions: PaletteEntry[] = [
    ...globalTransactions.map((transaction) => ({
      ...transaction,
      select: () =>
        transaction.ask
          ? onEnter({
              kind: "ask",
              title: transaction.title,
              question: transaction.ask,
              answer: transaction.run,
            })
          : onRun(() => transaction.run("")),
    })),
    ...(hasTask ? [] : taskTransactions).map((transaction) => ({
      ...transaction,
      select: () => onEnter({ kind: "pickTask", transaction }),
    })),
  ].map(
    ({ icon, title, area, keywords, code, shortcut, globalKeys, select }) => ({
      id: `transaction ${code}`,
      group: "Transactions",
      icon,
      title,
      context: area,
      keywords,
      code,
      shortcut,
      globalKeys,
      select,
    })
  )

  const places: PaletteEntry[] = [
    ...projects.map((project) => ({
      id: `project ${project.id}`,
      group: "Go to",
      icon: <ProjectIcon icon={project.icon} />,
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

  const searches: PaletteEntry[] = [
    ...filters.map((filter) => ({
      id: `filter ${filter.value}`,
      group: "Filter",
      icon: filter.icon,
      title: `${filter.isActive ? "Stop filtering" : "Filter"} by ${filter.label}`,
      isOnlyForSearch: true,
      select: () =>
        onRun(() => {
          void navigate(path)
          filter.toggle()
        }),
    })),
    ...automations.map((automation) => ({
      id: `automation ${automation.id}`,
      group: "Automations",
      icon: <IconBolt />,
      title: `Turn ${automation.isEnabled ? "off" : "on"} ${automation.name}`,
      context: "Automation",
      isOnlyForSearch: true,
      select: () => onRun(() => toggleAutomation(automation)),
    })),
  ]

  return { transactions, places: [...places, ...searches] }
}
