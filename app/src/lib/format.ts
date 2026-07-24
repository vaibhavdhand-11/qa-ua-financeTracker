import { format, parseISO } from 'date-fns'

// A single money formatter used across every screen (plan requirement 7).
export function formatMoney(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Compact money (e.g. axis ticks) — no decimals, grouped.
export function formatMoneyCompact(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'MMM d, yyyy')
}

export function formatMonthLabel(monthKey: string): string {
  // monthKey is "YYYY-MM"
  return format(parseISO(`${monthKey}-01`), 'MMMM yyyy')
}

export function formatMonthShort(monthKey: string): string {
  return format(parseISO(`${monthKey}-01`), 'MMM yyyy')
}

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7)
}

export function currentMonthKey(): string {
  return format(new Date(), 'yyyy-MM')
}

export function todayIso(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
