import { Check, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import { colorVar } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Category } from '@/data'

type Props = {
  categories: Category[]
  selected: string[]
  onChange: (ids: string[]) => void
}

export function CategoryMultiSelect({ categories, selected, onChange }: Props) {
  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }
  const label =
    selected.length === 0
      ? 'All categories'
      : selected.length === 1
        ? categories.find((c) => c.id === selected[0])?.name ?? '1 selected'
        : `${selected.length} categories`

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-between font-normal sm:w-52">
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="start">
        <div className="grid max-h-72 gap-0.5 overflow-y-auto">
          {categories.map((c) => {
            const isChecked = selected.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle(c.id)}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted',
                )}
              >
                <Checkbox checked={isChecked} className="pointer-events-none" />
                <span className="size-2 rounded-full" style={{ backgroundColor: colorVar(c.color) }} />
                <span className="truncate">{c.name}</span>
                {isChecked && <Check className="ml-auto size-3.5 text-primary" />}
              </button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
