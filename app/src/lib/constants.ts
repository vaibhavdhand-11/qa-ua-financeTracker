// Backend entity type names (session-namespaced) — the app and seeded data agree on these.
export const CATEGORY_ENTITY = 'category_caa233a385deb'
export const EXPENSE_ENTITY = 'expense_caa233a385deb'
export const SETTINGS_ENTITY = 'settings_caa233a385deb'

export const MAX_RECORDS = 1000

// Category color tokens map to CSS variables so a category color drives both
// its badge/dot and its chart series.
export const COLOR_TOKENS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'accent'] as const
export type ColorToken = (typeof COLOR_TOKENS)[number]

export function colorVar(token: string): string {
  return `var(--${token})`
}

// A small, curated set of lucide icon names offered when creating a category.
export const CATEGORY_ICONS = [
  'shopping-basket', 'utensils', 'car', 'house', 'shopping-bag', 'heart-pulse',
  'clapperboard', 'repeat', 'plane', 'coffee', 'wallet', 'gift', 'dumbbell',
  'book-open', 'gamepad-2', 'phone', 'wifi', 'fuel', 'pizza', 'shirt',
] as const

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'] as const
export type Currency = (typeof CURRENCIES)[number]
