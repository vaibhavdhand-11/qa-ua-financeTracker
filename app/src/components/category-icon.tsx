import {
  ShoppingBasket, Utensils, Car, House, ShoppingBag, HeartPulse, Clapperboard,
  Repeat, Plane, Coffee, Wallet, Gift, Dumbbell, BookOpen, Gamepad2, Phone,
  Wifi, Fuel, Pizza, Shirt, CircleDollarSign, type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { colorVar } from '@/lib/constants'

const ICONS: Record<string, LucideIcon> = {
  'shopping-basket': ShoppingBasket,
  'utensils': Utensils,
  'car': Car,
  'house': House,
  'shopping-bag': ShoppingBag,
  'heart-pulse': HeartPulse,
  'clapperboard': Clapperboard,
  'repeat': Repeat,
  'plane': Plane,
  'coffee': Coffee,
  'wallet': Wallet,
  'gift': Gift,
  'dumbbell': Dumbbell,
  'book-open': BookOpen,
  'gamepad-2': Gamepad2,
  'phone': Phone,
  'wifi': Wifi,
  'fuel': Fuel,
  'pizza': Pizza,
  'shirt': Shirt,
}

export function iconFor(name: string): LucideIcon {
  return ICONS[name] ?? CircleDollarSign
}

type Props = {
  icon: string
  color: string
  className?: string
  /** size of the tinted disc */
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: { box: 'size-7', icon: 'size-3.5' },
  md: { box: 'size-9', icon: 'size-4' },
  lg: { box: 'size-11', icon: 'size-5' },
} as const

export function CategoryIcon({ icon, color, className, size = 'md' }: Props) {
  const Icon = iconFor(icon)
  const s = SIZES[size]
  return (
    <span
      className={cn('inline-flex items-center justify-center rounded-md', s.box, className)}
      style={{
        backgroundColor: `color-mix(in srgb, ${colorVar(color)} 18%, transparent)`,
        color: colorVar(color),
      }}
    >
      <Icon className={s.icon} strokeWidth={2} />
    </span>
  )
}
