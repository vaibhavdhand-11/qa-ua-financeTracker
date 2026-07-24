import { getDaysInMonth, parseISO } from 'date-fns'
import { Plus, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader, ErrorState, EmptyState } from '@/components/ui-bits'
import { MonthSwitcher } from '@/components/month-switcher'
import { CategoryDonut, DayBars } from '@/components/charts'
import { CategoryBadge } from '@/components/category-badge'
import { useExpenseDialog } from '@/components/app-shell'
import { useCategories, useExpenses } from '@/data'
import { useUiStore } from '@/lib/store'
import { useSettings } from '@/data'
import {
  expensesInMonth, totalOf, spendByCategory, spendByDay, largestExpense,
} from '@/lib/analytics'
import { formatMoney, formatMonthLabel, formatDate } from '@/lib/format'
import { colorVar } from '@/lib/constants'

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-balance">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="mb-4 font-heading text-base font-medium">{title}</h2>
      {children}
    </section>
  )
}

export default function Overview() {
  const { addExpense, editExpense } = useExpenseDialog()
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
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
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
  const recent = [...monthExpenses]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)))
    .slice(0, 5)
  const catById = new Map(categories.map((c) => [c.id, c]))

  return (
    <div>
      {header}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total spent" value={formatMoney(total, currency)} />
        <Stat label="Transactions" value={String(monthExpenses.length)} />
        <Stat label="Avg / day" value={formatMoney(avgPerDay, currency)} />
        <Stat
          label="Largest"
          value={formatMoney(largest.amount, currency)}
          sub={catById.get(largest.categoryId)?.name}
        />
      </div>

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

      <section className="mt-6 rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-heading text-base font-medium">Recent activity</h2>
        </div>
        <ul className="divide-y divide-border">
          {recent.map((e) => {
            const cat = catById.get(e.categoryId)
            return (
              <li key={e.id}>
                <button
                  onClick={() => editExpense(e)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-muted/50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {cat && <CategoryBadge name={cat.name} color={cat.color} />}
                    <span className="truncate text-sm text-muted-foreground">{e.note || '—'}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-4">
                    <span className="hidden text-xs text-muted-foreground sm:inline">{formatDate(e.date)}</span>
                    <span className="font-heading font-medium tabular-nums">{formatMoney(e.amount, currency)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
