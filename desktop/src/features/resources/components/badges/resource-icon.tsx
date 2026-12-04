import { resourceProvider } from "@/features/resources/constants/providers"
import { toneClasses } from "@/lib/colors/tones"
import { cn } from "@/lib/utils"

interface ResourceIconProps {
  provider: string
  className?: string
}

export function ResourceIcon({ provider, className }: ResourceIconProps) {
  const { icon: ProviderGlyph, tone } = resourceProvider(provider)
  return (
    <ProviderGlyph
      className={cn("size-3.5 shrink-0", toneClasses(tone).text, className)}
    />
  )
}
