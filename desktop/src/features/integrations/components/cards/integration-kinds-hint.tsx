import { INTEGRATION_KINDS } from "@/features/integrations/constants/integration-kinds"

export function IntegrationKindsHint() {
  return (
    <ul className="flex flex-col gap-1">
      {Object.values(INTEGRATION_KINDS).map(({ label, description }) => (
        <li key={label}>
          <span className="font-medium">{label}:</span> {description}
        </li>
      ))}
    </ul>
  )
}
