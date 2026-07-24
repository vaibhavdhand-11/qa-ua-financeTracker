import * as React from 'react'
import { ArrowDownRight, ArrowUpRight, Minus, TrendingUp } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader, ErrorState, EmptyState } from '@/components/ui-bits'
import { MonthBars, CategoryAreaStack, type StackRow } from '@/components/charts'
import { useCategories, useExpenses, useSettings } from '@/data'
import {
  spendByMonth, spendByCategory, expensesInMonth, totalOf, recentMonths,
} from '@/lib/analytics'
import { formatMoney, formatMonthShort, formatMonthLabel } from '@/lib/format'
import { colorVar } from '@/lib/constants'
import { cn } from '@/lib/utils'

const TREND_WINDOW = 6
const TOP_SERIES = 5

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4">
        <h2 className="font-heading text-base font-medium">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

export default function Trends() {
  const { expenses, isLoading: loadingE, error: errorE } = useExpenses()
  const { categories, isLoading: loadingC, error: errorC } = useCategories()
  const { currency } = useSettings()

  const isLoading = loadingE || loadingC
  const error = errorE || errorC
  const header = <PageHeader title="Trends" description="How your spending moves across months." />

  const months = React.useMemo(() => recentMonths(expenses, TREND_WINDOW), [expenses])

  if (isLoading) {
    return (
      <div>
        {header}
        <div className="grid gap-4">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
      </div>
    )
  }

  if (error) return <div>{header}<ErrorState /></div>

  if (months.length < 2) {
    return (
      <div>
        {header}
        <EmptyState
          icon={TrendingUp}
          title="Not enough history yet"
          description="Add expenses across a few months and your trends will appear here."
        />
      </div>
    )
  }

  const monthTotals = spendByMonth(expenses, months)

  // Determine the top categories overall (across the window) for the stacked series.
  const windowExpenses = expenses.filter((e) => months.includes(e.date.slice(0, 7)))
  const topCats = spendByCategory(windowExpenses, categories).slice(0, TOP_SERIES)
  const topIds = new Set(topCats.map((c) => c.categoryId))

  const stackRows: StackRow[] = months.map((m) => {
    const row: StackRow = { label: formatMonthShort(m) }
    const inMonth = expensesInMonth(expenses, m)
    for (const cat of topCats) row[cat.categoryId] = 0
    for (const e of inMonth) {
      if (topIds.has(e.categoryId)) {
        row[e.categoryId] = (row[e.categoryId] as number) + e.amount
      }
    }
    return row
  })
  const series = topCats.map((c) => ({ key: c.categoryId, name: c.name, color: c.color }))

  // This month vs last month comparison.
  const thisKey = months[months.length - 1]
  const lastKey = months[months.length - 2]
  const thisExp = expensesInMonth(expenses, thisKey)
  const lastExp = expensesInMonth(expenses, lastKey)
  const thisTotal = totalOf(thisExp)
  const lastTotal = totalOf(lastExp)
  const delta = thisTotal - lastTotal
  const deltaPct = lastTotal ? Math.round((delta / lastTotal) * 100) : 0

  const thisByCat = new Map(spendByCategory(thisExp, categories).map((s) => [s.categoryId, s.total]))
  const lastByCat = new Map(spendByCategory(lastExp, categories).map((s) => [s.categoryId, s.total]))
  const allIds = new Set([...thisByCat.keys(), ...lastByCat.keys()])
  const catById = new Map(categories.map((c) => [c.id, c]))
  const catDeltas = Array.from(allIds)
    .map((id) => {
      const now = thisByCat.get(id) ?? 0
      const prev = lastByCat.get(id) ?? 0
      return { id, name: catById.get(id)?.name ?? 'Uncategorized', color: catById.get(id)?.color ?? 'chart-1', now, prev, delta: now - prev }
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))

  return (
    <div>
      {header}

      <div className="grid gap-4">
        <Panel title="Total spend per month" subtitle={`Last ${months.length} months`}>
          <MonthBars data={monthTotals} labelOf={formatMonthShort} currency={currency} />
        </Panel>

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Panel title="Category spend over time" subtitle="Top categories, stacked">
              <CategoryAreaStack data={stackRows} series={series} currency={currency} />
            </Panel>
          </div>

          <div className="lg:col-span-2">
            <Panel
              title="This month vs last"
              subtitle={`${formatMonthLabel(thisKey)} vs ${formatMonthLabel(lastKey)}`}
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="font-heading text-3xl font-semibold tabular-nums tracking-tight text-money">
                  {formatMoney(thisTotal, currency)}
                </span>
                <DeltaPill delta={delta} pct={deltaPct} currency={currency} />
              </div>
              <ul className="grid gap-1">
                {catDeltas.slice(0, 7).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-1 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: colorVar(d.color) }} />
                      <span className="truncate">{d.name}</span>
                    </span>
                    <DeltaText delta={d.delta} currency={currency} />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  )
}

function DeltaPill({ delta, pct, currency }: { delta: number; pct: number; currency: string }) {
  const up = delta > 0
  const flat = delta === 0
  const color = flat ? 'text-muted-foreground' : up ? 'text-[var(--chart-3)]' : 'text-[var(--chart-5)]'
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex items-center gap-1 text-sm font-medium tabular-nums', color)}>
      <Icon className="size-4" />
      {up ? '+' : ''}{formatMoney(delta, currency)} ({pct > 0 ? '+' : ''}{pct}%)
    </span>
  )
}

function DeltaText({ delta, currency }: { delta: number; currency: string }) {
  const up = delta > 0
  const flat = Math.abs(delta) < 0.005
  if (flat) return <span className="text-xs tabular-nums text-muted-foreground">no change</span>
  const color = up ? 'text-[var(--chart-3)]' : 'text-[var(--chart-5)]'
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-0.5 text-xs font-medium tabular-nums', color)}>
      <Icon className="size-3.5" />
      {up ? '+' : '−'}{formatMoney(Math.abs(delta), currency)}
    </span>
  )
}
