import * as React from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader, ErrorState } from '@/components/ui-bits'
import { CategoryIcon } from '@/components/category-icon'
import { CategoryDialog } from '@/components/category-dialog'
import { CategoryDeleteDialog } from '@/components/category-delete-dialog'
import { useCategories, useExpenses, useSettings } from '@/data'
import type { Category } from '@/data'
import { formatMoney } from '@/lib/format'

export default function Categories() {
  const { categories, isLoading: loadingC, error: errorC } = useCategories()
  const { expenses, isLoading: loadingE, error: errorE } = useExpenses()
  const { currency } = useSettings()

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Category | null>(null)
  const [deleting, setDeleting] = React.useState<Category | null>(null)

  const stats = React.useMemo(() => {
    const acc = new Map<string, { count: number; total: number }>()
    for (const e of expenses) {
      const cur = acc.get(e.categoryId) ?? { count: 0, total: 0 }
      cur.count += 1
      cur.total += e.amount
      acc.set(e.categoryId, cur)
    }
    return acc
  }, [expenses])

  const openCreate = () => { setEditing(null); setDialogOpen(true) }
  const openEdit = (c: Category) => { setEditing(c); setDialogOpen(true) }

  const isLoading = loadingC || loadingE
  const error = errorC || errorE

  const header = (
    <PageHeader
      title="Categories"
      description="Organize your spending. Rename, recolor or reassign icons anytime."
      actions={<Button onClick={openCreate}><Plus className="mr-1.5 size-4" /> New category</Button>}
    />
  )

  if (isLoading) {
    return (
      <div>
        {header}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (error) return <div>{header}<ErrorState /></div>

  return (
    <div>
      {header}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => {
          const s = stats.get(c.id) ?? { count: 0, total: 0 }
          return (
            <div
              key={c.id}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-ring/40"
            >
              <CategoryIcon icon={c.icon} color={c.color} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {s.count} {s.count === 1 ? 'expense' : 'expenses'} · {formatMoney(s.total, currency)}
                </p>
              </div>
              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`}>
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleting(c)}
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
        existingNames={categories.map((c) => c.name)}
      />
      <CategoryDeleteDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        category={deleting}
        categories={categories}
        expenses={expenses}
      />
    </div>
  )
}
