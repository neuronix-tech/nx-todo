import { defineConfig, devices } from "@playwright/test"

const PORT = 1431
const BUILD = "e2e/results/app"

export default defineConfig({
  testDir: "e2e/specs",
  outputDir: "e2e/results/reports",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "line",
  use: {
    ...devices["Desktop Safari"],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npx vite build --outDir ${BUILD} --emptyOutDir && npx vite preview --outDir ${BUILD} --port ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
  },
})
