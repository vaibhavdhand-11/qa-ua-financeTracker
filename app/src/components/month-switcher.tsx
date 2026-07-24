import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, format, parseISO } from 'date-fns'
import { Button } from '@/components/ui/button'
import { formatMonthLabel, currentMonthKey } from '@/lib/format'

type Props = {
  value: string
  onChange: (monthKey: string) => void
}

export function MonthSwitcher({ value, onChange }: Props) {
  const shift = (delta: number) => {
    const next = format(addMonths(parseISO(`${value}-01`), delta), 'yyyy-MM')
    onChange(next)
  }
  const isCurrent = value >= currentMonthKey()

  return (
    <div className="flex items-center gap-1 rounded-md border border-border bg-card px-1 py-1">
      <Button variant="ghost" size="icon" className="size-8" onClick={() => shift(-1)} aria-label="Previous month">
        <ChevronLeft className="size-4" />
      </Button>
      <span className="min-w-40 text-center font-heading text-sm font-medium">
        {formatMonthLabel(value)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="size-8"
        onClick={() => shift(1)}
        disabled={isCurrent}
        aria-label="Next month"
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}
