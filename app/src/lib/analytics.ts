import { getDaysInMonth, parseISO } from 'date-fns'
import type { Category, Expense } from '@/data/types'
import { monthKeyOf } from '@/lib/format'

export function expensesInMonth(expenses: Expense[], monthKey: string): Expense[] {
  return expenses.filter((e) => monthKeyOf(e.date) === monthKey)
}

export function totalOf(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0)
}

export function availableMonths(expenses: Expense[]): string[] {
  const set = new Set(expenses.map((e) => monthKeyOf(e.date)))
  return Array.from(set).sort().reverse()
}

export type CategorySlice = {
  categoryId: string
  name: string
  color: string
  total: number
  count: number
}

export function spendByCategory(expenses: Expense[], categories: Category[]): CategorySlice[] {
  const byId = new Map(categories.map((c) => [c.id, c]))
  const acc = new Map<string, { total: number; count: number }>()
  for (const e of expenses) {
    const cur = acc.get(e.categoryId) ?? { total: 0, count: 0 }
    cur.total += e.amount
    cur.count += 1
    acc.set(e.categoryId, cur)
  }
  return Array.from(acc.entries())
    .map(([categoryId, v]) => {
      const cat = byId.get(categoryId)
      return {
        categoryId,
        name: cat?.name ?? 'Uncategorized',
        color: cat?.color ?? 'chart-1',
        total: v.total,
        count: v.count,
      }
    })
    .sort((a, b) => b.total - a.total)
}

export type DaySpend = { day: number; total: number }

export function spendByDay(expenses: Expense[], monthKey: string): DaySpend[] {
  const days = getDaysInMonth(parseISO(`${monthKey}-01`))
  const buckets: DaySpend[] = Array.from({ length: days }, (_, i) => ({ day: i + 1, total: 0 }))
  for (const e of expenses) {
    const d = parseISO(e.date).getDate()
    if (d >= 1 && d <= days) buckets[d - 1].total += e.amount
  }
  return buckets
}

export type MonthTotal = { monthKey: string; total: number }

export function spendByMonth(expenses: Expense[], months: string[]): MonthTotal[] {
  const acc = new Map<string, number>()
  for (const e of expenses) {
    const k = monthKeyOf(e.date)
    acc.set(k, (acc.get(k) ?? 0) + e.amount)
  }
  return months.map((monthKey) => ({ monthKey, total: acc.get(monthKey) ?? 0 }))
}

// Rolling window of the last N month keys ending at the latest month present.
export function recentMonths(expenses: Expense[], count: number): string[] {
  const months = availableMonths(expenses)
  return months.slice(0, count).reverse()
}

export function largestExpense(expenses: Expense[]): Expense | null {
  if (expenses.length === 0) return null
  return expenses.reduce((max, e) => (e.amount > max.amount ? e : max))
}
