import * as React from 'react'
import { getDaysInMonth, parseISO, subMonths, format } from 'date-fns'
import { ArrowDownRight, ArrowUpRight, Plus, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader, ErrorState, EmptyState } from '@/components/ui-bits'
import { MonthSwitcher } from '@/components/month-switcher'
import { CategoryDonut, DayBars } from '@/components/charts'
import { useExpenseDialog } from '@/components/app-shell'
import { useCategories, useExpenses, useSettings } from '@/data'
import { useUiStore } from '@/lib/store'
import {
  expensesInMonth, totalOf, spendByCategory, spendByDay, largestExpense,
} from '@/lib/analytics'
import { formatMoney, formatMonthLabel } from '@/lib/format'
import { colorVar } from '@/lib/constants'
import { cn } from '@/lib/utils'

// Animate a figure from 0 to its value on mount (ease-out cubic). Honors
// prefers-reduced-motion by snapping straight to the final value.
function useCountUp(target: number, duration = 550): number {
  const [value, setValue] = React.useState(target)
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }
    let raf = 0
    let startTs = 0
    const step = (ts: number) => {
      if (!startTs) startTs = ts
      const t = Math.min(1, (ts - startTs) / duration)
      setValue(target * (1 - Math.pow(1 - t, 3)))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}

// Month-over-month change. Rising spend reads as caution (destructive),
// falling spend as easing (emerald) — the arrow carries the direction too.
function MonthDelta({ current, previous }: { current: number; previous: number }) {
  const ratio = (current - previous) / previous
  const up = ratio >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 font-medium tabular-nums',
        up ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400',
      )}
    >
      <Icon className="size-3.5" />
      {Math.abs(Math.round(ratio * 100))}%
    </span>
  )
}

function StatCell({
  label,
  value,
  sub,
  className,
}: {
  label: string
  value: string
  sub?: string
  className?: string
}) {
  return (
    <div className={cn('bg-card p-5', className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      {sub && <p className="mt-1 truncate text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

// The month summary: the total spent leads (large, editorial, in the reserved
// money amber), with the three supporting figures as hairline-divided cells —
// one composed unit, not four equal tiles.
function Summary({
  total,
  previousTotal,
  monthLabel,
  currency,
  count,
  avgPerDay,
  largest,
  largestCategory,
}: {
  total: number
  previousTotal: number
  monthLabel: string
  currency: string
  count: number
  avgPerDay: number
  largest: number
  largestCategory?: string
}) {
  const animated = useCountUp(total)
  return (
    <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
      <div className="col-span-2 bg-card p-6 lg:col-span-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Total spent
        </p>
        <p className="mt-2 font-heading text-[2.5rem] font-semibold leading-none tracking-tight tabular-nums text-money">
          {formatMoney(animated, currency)}
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>{monthLabel}</span>
          {previousTotal > 0 && (
            <span className="flex items-center gap-1.5">
              <MonthDelta current={total} previous={previousTotal} />
              vs last month
            </span>
          )}
        </p>
      </div>
      <StatCell label="Transactions" value={String(count)} />
      <StatCell label="Avg / day" value={formatMoney(avgPerDay, currency)} />
      <StatCell
        className="col-span-2 lg:col-span-1"
        label="Largest"
        value={formatMoney(largest, currency)}
        sub={largestCategory}
      />
    </section>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 font-heading text-base font-medium">{title}</h2>
      {children}
    </section>
  )
}

export default function Overview() {
  const { addExpense } = useExpenseDialog()
  const selectedMonth = useUiStore((s) => s.selectedMonth)
  const setSelectedMonth = useUiStore((s) => s.setSelectedMonth)
  const { currency } = useSettings()

  const { expenses, isLoading: loadingE, error: errorE } = useExpenses()
  const { categories, isLoading: loadingC, error: errorC } = useCategories()

  const isLoading = loadingE || loadingC
  const error = errorE || errorC

  const header = (
    <PageHeader
      title="Overview"
      description="Your spending at a glance for the month."
      actions={<MonthSwitcher value={selectedMonth} onChange={setSelectedMonth} />}
    />
  )

  if (isLoading) {
    return (
      <div>
        {header}
        <Skeleton className="h-[132px] rounded-xl" />
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl lg:col-span-3" />
        </div>
      </div>
    )
  }

  if (error) return <div>{header}<ErrorState /></div>

  const monthExpenses = expensesInMonth(expenses, selectedMonth)

  if (monthExpenses.length === 0) {
    return (
      <div>
        {header}
        <EmptyState
          icon={Wallet}
          title={`No expenses logged for ${formatMonthLabel(selectedMonth)}`}
          description="Start tracking your spending for this month, or switch to a month that has activity."
          action={
            <Button onClick={addExpense}>
              <Plus className="mr-1.5 size-4" /> Add expense
            </Button>
          }
        />
      </div>
    )
  }

  const total = totalOf(monthExpenses)
  const days = getDaysInMonth(parseISO(`${selectedMonth}-01`))
  const avgPerDay = total / days
  const largest = largestExpense(monthExpenses)!
  const byCategory = spendByCategory(monthExpenses, categories)
  const byDay = spendByDay(monthExpenses, selectedMonth)
  const catById = new Map(categories.map((c) => [c.id, c]))

  const prevMonthKey = format(subMonths(parseISO(`${selectedMonth}-01`), 1), 'yyyy-MM')
  const previousTotal = totalOf(expensesInMonth(expenses, prevMonthKey))

  return (
    <div>
      {header}

      <Summary
        total={total}
        previousTotal={previousTotal}
        monthLabel={formatMonthLabel(selectedMonth)}
        currency={currency}
        count={monthExpenses.length}
        avgPerDay={avgPerDay}
        largest={largest.amount}
        largestCategory={catById.get(largest.categoryId)?.name}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Panel title="Spend by category">
            <CategoryDonut data={byCategory} currency={currency} />
            <ul className="mt-4 grid gap-2">
              {byCategory.slice(0, 5).map((s) => {
                const pct = total ? Math.round((s.total / total) * 100) : 0
                return (
                  <li key={s.categoryId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 truncate">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorVar(s.color) }} />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      {formatMoney(s.total, currency)} · {pct}%
                    </span>
                  </li>
                )
              })}
            </ul>
          </Panel>
        </div>
        <div className="lg:col-span-3">
          <Panel title="Spend by day">
            <DayBars data={byDay} currency={currency} />
          </Panel>
        </div>
      </div>

    </div>
  )
}
