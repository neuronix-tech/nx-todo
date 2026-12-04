import type { ItemFact } from "@/types/bindings/integrations"

export function ItemFacts({ facts }: { facts: ItemFact[] }) {
  if (facts.length === 0) return null

  return (
    <dl className="flex flex-col gap-1 text-xs/relaxed select-text">
      {facts.map((fact) => (
        <div key={fact.label} className="flex gap-3">
          <dt className="w-20 shrink-0 text-muted-foreground">{fact.label}</dt>
          <dd className="min-w-0 wrap-anywhere whitespace-pre-line">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
