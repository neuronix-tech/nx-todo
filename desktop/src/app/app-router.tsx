import { createBrowserRouter, Navigate, RouterProvider } from "react-router"

import { MainLayout } from "@/app/layouts/main-layout"
import { ErrorPage } from "@/app/pages/error-page"
import { AutomationPage } from "@/features/automations/pages/automation-page"
import { AutomationsPage } from "@/features/automations/pages/automations-page"
import { CapturePage } from "@/features/capture/pages/capture-page"
import { IntegrationPage } from "@/features/integrations/pages/integration-page"
import { IntegrationsPage } from "@/features/integrations/pages/integrations-page"
import { ProjectsPage } from "@/features/projects/pages/projects-page"
import { SettingsPage } from "@/features/settings/pages/settings-page"
import { DuePage } from "@/features/tasks/pages/due-page"
import { TasksPage } from "@/features/tasks/pages/tasks-page"
import { ViewsPage } from "@/features/views/pages/views-page"

const TASK = [{ path: "task/:taskId", element: null }]

const router = createBrowserRouter([
  { path: "/capture", element: <CapturePage /> },
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <TasksPage />, children: TASK },
      { path: "/due", element: <DuePage />, children: TASK },
      { path: "/projects", element: <ProjectsPage /> },
      { path: "/projects/:id", element: <TasksPage />, children: TASK },
      { path: "/views", element: <ViewsPage /> },
      { path: "/views/:id", element: <TasksPage />, children: TASK },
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
