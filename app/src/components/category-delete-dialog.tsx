import * as React from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { colorVar } from '@/lib/constants'
import { useDeleteCategory, useReassignExpenses } from '@/data'
import type { Category, Expense } from '@/data'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: Category | null
  categories: Category[]
  expenses: Expense[] // all expenses (to find this category's)
}

export function CategoryDeleteDialog({ open, onOpenChange, category, categories, expenses }: Props) {
  const { deleteCategory, isPending: deleting } = useDeleteCategory()
  const { reassignExpenses } = useReassignExpenses()
  const [busy, setBusy] = React.useState(false)
  const [target, setTarget] = React.useState<string>('')

  const affected = category ? expenses.filter((e) => e.categoryId === category.id) : []
  const others = categories.filter((c) => c.id !== category?.id)

  React.useEffect(() => {
    if (open) setTarget(others[0]?.id ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category])

  async function handleDelete() {
    if (!category) return
    setBusy(true)
    try {
      if (affected.length > 0) {
        if (!target) {
          toast.error('Choose a category to move these expenses to.')
          setBusy(false)
          return
        }
        await reassignExpenses(affected, target)
      }
      await deleteCategory(category.id)
      toast.success('Category deleted')
      onOpenChange(false)
    } catch {
      toast.error('Could not delete the category. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const noOthers = others.length === 0
  const isPending = busy || deleting

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Delete “{category?.name}”?</DialogTitle>
          <DialogDescription>
            {affected.length === 0
              ? 'This category has no expenses and will be removed.'
              : `${affected.length} ${affected.length === 1 ? 'expense uses' : 'expenses use'} this category. Move them to another category before deleting.`}
          </DialogDescription>
        </DialogHeader>

        {affected.length > 0 && (
          <div className="grid gap-2">
            <Label>Move expenses to</Label>
            {noOthers ? (
              <p className="text-sm text-destructive">
                Create another category first — there’s nowhere to move these expenses.
              </p>
            ) : (
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {others.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2">
                        <span className="size-2 rounded-full" style={{ backgroundColor: colorVar(c.color) }} />
                        {c.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleDelete}
            disabled={isPending || (affected.length > 0 && noOthers)}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isPending && <LoaderCircle className="mr-2 size-4 animate-spin" />}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
