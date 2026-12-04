import { NoDataEmptyState } from "@/components/data-display/no-data-empty-state"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { IconAlertTriangle } from "@tabler/icons-react"

export function ErrorPage() {
  return (
    <main
      data-tauri-drag-region
      className="flex h-full items-center justify-center"
    >
      <NoDataEmptyState
        icon={<IconAlertTriangle />}
        title="This page stopped working"
        description="Your tasks are safe. Reload the page to continue."
        action={
          <Button autoFocus onClick={() => window.location.assign("/")}>
            Reload
            <Kbd className="bg-primary-foreground/15 text-primary-foreground">
              ↵
            </Kbd>
          </Button>
        }
      />
    </main>
  )
}
