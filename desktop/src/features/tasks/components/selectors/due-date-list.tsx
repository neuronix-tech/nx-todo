import { DateOptionList } from "@/components/forms/date-option-list"

interface DueDateListProps {
  value: string | null
  onSelect: (value: string | null) => void
}

export function DueDateList({ value, onSelect }: DueDateListProps) {
  return (
    <DateOptionList
      value={value}
      placeholder="Set due date..."
      noneLabel="No due date"
      onSelect={onSelect}
    />
  )
}
