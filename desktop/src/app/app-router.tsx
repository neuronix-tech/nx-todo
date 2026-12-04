import { BrowserRouter, Navigate, Route, Routes } from "react-router"

import { MainLayout } from "@/app/layouts/main-layout"
import { AutomationsPage } from "@/features/automations/pages/automations-page"
import { CapturePage } from "@/features/capture/pages/capture-page"
import { IntegrationPage } from "@/features/integrations/pages/integration-page"
import { IntegrationsPage } from "@/features/integrations/pages/integrations-page"
import { SettingsPage } from "@/features/settings/pages/settings-page"
import { TasksPage } from "@/features/tasks/pages/tasks-page"

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/capture" element={<CapturePage />} />
        <Route element={<MainLayout />}>
          <Route index element={<TasksPage />} />
          <Route path="/automations" element={<AutomationsPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/integrations/:provider" element={<IntegrationPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
