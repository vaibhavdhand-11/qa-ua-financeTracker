import * as React from 'react'
import { Plus, Search, X, ArrowUpDown, Pencil, Trash2, Receipt, SlidersHorizontal, Paperclip } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PageHeader, ErrorState, EmptyState } from '@/components/ui-bits'
import { CategoryBadge } from '@/components/category-badge'
import { CategoryMultiSelect } from '@/components/category-multiselect'
import { useExpenseDialog } from '@/components/app-shell'
import { useCategories, useExpenses, useDeleteExpense, useSettings } from '@/data'
import type { Expense, ExpenseQuery } from '@/data'
import { useUiStore, type SortField } from '@/lib/store'
import { formatMoney, formatDate } from '@/lib/format'

export default function Transactions() {
  const { addExpense, editExpense } = useExpenseDialog()
  const filters = useUiStore((s) => s.filters)
  const setFilter = useUiStore((s) => s.setFilter)
  const clearFilters = useUiStore((s) => s.clearFilters)
  const { currency } = useSettings()
  const { deleteExpense, isPending: deleting } = useDeleteExpense()

  const [pendingDelete, setPendingDelete] = React.useState<Expense | null>(null)

  // Build the server-side query from filters (category / date / amount / sort).
  const query = React.useMemo<ExpenseQuery>(() => {
    const leaves = []
    if (filters.categoryIds.length) {
      leaves.push({ field: 'properties.categoryId', op: 'IN', values: filters.categoryIds })
    }
    if (filters.from) leaves.push({ field: 'properties.date', op: 'GTE', values: [filters.from] })
    if (filters.to) leaves.push({ field: 'properties.date', op: 'LTE', values: [filters.to] })
    const min = parseFloat(filters.minAmount)
    const max = parseFloat(filters.maxAmount)
    if (!Number.isNaN(min)) leaves.push({ field: 'properties.amount', op: 'GTE', values: [min] })
    if (!Number.isNaN(max)) leaves.push({ field: 'properties.amount', op: 'LTE', values: [max] })
    return {
      filter: leaves.length ? { op: 'AND', values: leaves } : undefined,
      sortField: filters.sortField,
      sortOrder: filters.sortOrder === 'asc' ? 'ASC' : 'DESC',
    }
  }, [filters])

  const { expenses, isLoading: loadingE, error: errorE } = useExpenses(query)
  const { categories, isLoading: loadingC, error: errorC } = useCategories()
  const catById = React.useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])

  // Free-text search runs over note + category name on the already-scoped result.
  const term = filters.search.trim().toLowerCase()
  const rows = term
    ? expenses.filter((e) => {
        const cat = catById.get(e.categoryId)
        return (
          e.note.toLowerCase().includes(term) ||
          (cat?.name.toLowerCase().includes(term) ?? false)
        )
      })
    : expenses

  const filterCount =
    (filters.categoryIds.length ? 1 : 0) +
    (filters.from || filters.to ? 1 : 0) +
    (filters.minAmount || filters.maxAmount ? 1 : 0) +
    (term ? 1 : 0)

  const filteredTotal = rows.reduce((s, e) => s + e.amount, 0)

  const toggleSort = (field: SortField) => {
    if (filters.sortField === field) {
      setFilter('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setFilter('sortField', field)
      setFilter('sortOrder', 'desc')
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    try {
      await deleteExpense(pendingDelete.id)
      toast.success('Expense deleted')
    } catch {
      toast.error('Could not delete. Please try again.')
    } finally {
      setPendingDelete(null)
    }
  }

  const error = errorE || errorC
  const isLoading = loadingE || loadingC

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Every expense you’ve logged. Search, filter and sort to find anything."
        actions={
          <Button onClick={addExpense}>
            <Plus className="mr-1.5 size-4" /> Add expense
          </Button>
        }
      />

      {/* Filter bar */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-end">
          <div className="grid flex-1 gap-1.5 lg:min-w-56">
            <Label htmlFor="search" className="text-xs text-muted-foreground">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Note or category…"
                value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <CategoryMultiSelect
              categories={categories}
              selected={filters.categoryIds}
              onChange={(ids) => setFilter('categoryIds', ids)}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="from" className="text-xs text-muted-foreground">From</Label>
            <Input
              id="from"
              type="date"
              value={filters.from ?? ''}
              onChange={(e) => setFilter('from', e.target.value || null)}
              className="w-40"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="to" className="text-xs text-muted-foreground">To</Label>
            <Input
              id="to"
              type="date"
              value={filters.to ?? ''}
              onChange={(e) => setFilter('to', e.target.value || null)}
              className="w-40"
            />
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs text-muted-foreground">Amount</Label>
            <div className="flex items-center gap-2">
              <Input
                inputMode="decimal"
                placeholder="Min"
                value={filters.minAmount}
                onChange={(e) => setFilter('minAmount', e.target.value)}
                className="w-24"
              />
              <span className="text-muted-foreground">–</span>
              <Input
                inputMode="decimal"
                placeholder="Max"
                value={filters.maxAmount}
                onChange={(e) => setFilter('maxAmount', e.target.value)}
                className="w-24"
              />
            </div>
          </div>

          {filterCount > 0 && (
            <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground">
              <X className="mr-1 size-4" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Summary bar */}
      <div className="mt-4 flex items-center justify-between px-1 text-sm">
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">{rows.length}</span>{' '}
          {rows.length === 1 ? 'transaction' : 'transactions'}
          {filterCount > 0 && <span className="ml-1 text-muted-foreground">(filtered)</span>}
        </p>
        <p className="text-muted-foreground">
          Total <span className="font-heading font-medium text-foreground tabular-nums">{formatMoney(filteredTotal, currency)}</span>
        </p>
      </div>

      {/* Table */}
      <div className="mt-3 overflow-hidden rounded-xl border border-border bg-card">
        {isLoading ? (
          <div className="space-y-px p-4">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : error ? (
          <ErrorState />
        ) : rows.length === 0 ? (
          filterCount > 0 ? (
            <EmptyState
              icon={SlidersHorizontal}
              title="No transactions match your filters"
              description="Try widening your date range or clearing some filters."
              action={<Button variant="outline" onClick={clearFilters}><X className="mr-1 size-4" /> Clear filters</Button>}
              className="border-0"
            />
          ) : (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              description="Log your first expense to start building your ledger."
              action={<Button onClick={addExpense}><Plus className="mr-1.5 size-4" /> Add expense</Button>}
              className="border-0"
            />
          )
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>
                  <button onClick={() => toggleSort('date')} className="inline-flex items-center gap-1 hover:text-foreground">
                    Date <ArrowUpDown className="size-3" />
                  </button>
                </TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Note</TableHead>
                <TableHead className="text-right">
                  <button onClick={() => toggleSort('amount')} className="inline-flex items-center gap-1 hover:text-foreground">
                    Amount <ArrowUpDown className="size-3" />
                  </button>
                </TableHead>
                <TableHead className="w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => {
                const cat = catById.get(e.categoryId)
                return (
                  <TableRow key={e.id} className="group">
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(e.date)}</TableCell>
                    <TableCell>{cat && <CategoryBadge name={cat.name} color={cat.color} />}</TableCell>
                    <TableCell className="max-w-[280px] text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <span className="truncate">{e.note || '—'}</span>
                        {e.attachmentData && (
                          <a
                            href={e.attachmentData}
                            target="_blank"
                            rel="noreferrer"
                            download={e.attachmentName}
                            className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs text-foreground transition-colors hover:bg-accent"
                            title={e.attachmentName}
                            aria-label={`View attachment ${e.attachmentName}`}
                          >
                            <Paperclip className="size-3.5" />
                          </a>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-heading font-medium tabular-nums">
                      {formatMoney(e.amount, currency)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => editExpense(e)} aria-label="Edit">
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-destructive" onClick={() => setPendingDelete(e)} aria-label="Delete">
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete && (
                <>This will permanently remove {formatMoney(pendingDelete.amount, currency)}
                {pendingDelete.note ? ` — ${pendingDelete.note}` : ''}. This can’t be undone.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); confirmDelete() }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
