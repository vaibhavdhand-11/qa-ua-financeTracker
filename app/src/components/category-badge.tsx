import { cn } from '@/lib/utils'
import { colorVar } from '@/lib/constants'

type Props = {
  name: string
  color: string
  className?: string
}

export function CategoryBadge({ name, color, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        className,
      )}
      style={{
        backgroundColor: `color-mix(in srgb, ${colorVar(color)} 14%, transparent)`,
        color: colorVar(color),
      }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: colorVar(color) }} />
      {name}
    </span>
  )
}
