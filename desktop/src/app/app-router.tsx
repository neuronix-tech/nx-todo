import { createBrowserRouter, Navigate, RouterProvider } from "react-router"

import { MainLayout } from "@/app/layouts/main-layout"
import { ErrorPage } from "@/app/pages/error-page"
import { AlarmPanelPage } from "@/features/alarms/pages/alarm-panel-page"
import { AlarmsPage } from "@/features/alarms/pages/alarms-page"
import { AutomationPage } from "@/features/automations/pages/automation-page"
import { AutomationsPage } from "@/features/automations/pages/automations-page"
import { CapturePage } from "@/features/capture/pages/capture-page"
import { FocusPage } from "@/features/focus/pages/focus-page"
import { IntegrationPage } from "@/features/integrations/pages/integration-page"
import { IntegrationsPage } from "@/features/integrations/pages/integrations-page"
import { MessagesPage } from "@/features/messages/pages/messages-page"
import { ProjectsPage } from "@/features/projects/pages/projects-page"
import { SettingsPage } from "@/features/settings/pages/settings-page"
import { TasksPage } from "@/features/tasks/pages/tasks-page"
import { ViewsPage } from "@/features/views/pages/views-page"

const TASK = [{ path: "task/:taskId", element: null }]

const TASK_LISTS = [
  "status",
  "priority",
  "due",
  "tags",
  "apps",
  "projects",
  "views",
  "show",
  "work",
  "daily",
]

const router = createBrowserRouter([
  { path: "/capture", element: <CapturePage /> },
  { path: "/focus", element: <FocusPage /> },
  { path: "/alarm", element: <AlarmPanelPage /> },
  { path: "/messages", element: <MessagesPage /> },
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <TasksPage />, children: TASK },
      ...TASK_LISTS.map((section) => ({
        path: `/${section}/:id`,
        element: <TasksPage />,
        children: TASK,
      })),
      { path: "/projects", element: <ProjectsPage /> },
      { path: "/views", element: <ViewsPage /> },
      { path: "/alarms", element: <AlarmsPage /> },
      { path: "/automations", element: <AutomationsPage /> },
      { path: "/automations/:id", element: <AutomationPage /> },
      { path: "/integrations", element: <IntegrationsPage /> },
      { path: "/integrations/:provider", element: <IntegrationPage /> },
      { path: "/settings", element: <SettingsPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
