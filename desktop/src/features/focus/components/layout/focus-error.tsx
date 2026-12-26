import { Button } from "@/components/ui/button"

interface FocusErrorProps {
  message: string
  onRetry: () => void
}

export function FocusError({ message, onRetry }: FocusErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 px-4 py-3 text-xs/relaxed"
    >
      <p>
        Your focus list could not be read. Its text was not changed.
        <span className="block text-muted-foreground">{message}</span>
      </p>
      <Button variant="outline" size="sm" autoFocus onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
