import * as React from 'react'
import { LoaderCircle, Paperclip, X, FileText } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { colorVar } from '@/lib/constants'
import { todayIso } from '@/lib/format'
import { useCreateExpense, useUpdateExpense } from '@/data'
import type { Category, Expense } from '@/data'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  expense?: Expense | null
}

const AMOUNT_RE = /^\d+(\.\d{1,2})?$/
const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024
const ATTACHMENT_ACCEPT = 'image/*,application/pdf'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function ExpenseDialog({ open, onOpenChange, categories, expense }: Props) {
  const isEdit = !!expense
  const { createExpense, isPending: creating } = useCreateExpense()
  const { updateExpense, isPending: updating } = useUpdateExpense()
  const isPending = creating || updating

  const [amount, setAmount] = React.useState('')
  const [categoryId, setCategoryId] = React.useState('')
  const [date, setDate] = React.useState(todayIso())
  const [note, setNote] = React.useState('')
  const [attachmentName, setAttachmentName] = React.useState('')
  const [attachmentData, setAttachmentData] = React.useState('')
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Reset the form whenever the dialog opens (create) or the target changes (edit).
  React.useEffect(() => {
    if (!open) return
    setError(null)
    if (expense) {
      setAmount(String(expense.amount))
      setCategoryId(expense.categoryId)
      setDate(expense.date)
      setNote(expense.note)
      setAttachmentName(expense.attachmentName)
      setAttachmentData(expense.attachmentData)
    } else {
      setAmount('')
      setCategoryId(categories[0]?.id ?? '')
      setDate(todayIso())
      setNote('')
      setAttachmentName('')
      setAttachmentData('')
    }
  }, [open, expense, categories])

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_ATTACHMENT_BYTES) {
      toast.error('Attachment must be 2 MB or smaller.')
      return
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      setAttachmentName(file.name)
      setAttachmentData(dataUrl)
    } catch {
      toast.error('Could not read that file. Please try another.')
    }
  }

  function handleRemoveAttachment() {
    setAttachmentName('')
    setAttachmentData('')
  }

  function validate(): string | null {
    if (!amount.trim() || !AMOUNT_RE.test(amount.trim())) return 'Enter an amount with up to 2 decimals.'
    if (Number(amount) <= 0) return 'Amount must be greater than zero.'
    if (!categoryId) return 'Choose a category.'
    if (!date) return 'Choose a date.'
    return null
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    const input = { amount: Number(amount), categoryId, date, note: note.trim(), attachmentName, attachmentData }
    try {
      if (expense) {
        await updateExpense(expense, input)
        toast.success('Expense updated')
      } else {
        await createExpense(input)
        toast.success('Expense added')
      }
      onOpenChange(false)
    } catch {
      toast.error('Something went wrong. Please try again.')
    }
  }

  const selected = categories.find((c) => c.id === categoryId)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {isEdit ? 'Edit expense' : 'Add expense'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the details of this expense.' : 'Log what you spent and where it went.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid min-w-0 gap-5">
          <div className="grid gap-2">
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                id="amount"
                inputMode="decimal"
                autoFocus
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7 font-heading text-lg tabular-nums"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Choose a category">
                  {selected && (
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ backgroundColor: colorVar(selected.color) }} />
                      {selected.name}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ backgroundColor: colorVar(c.color) }} />
                      {c.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              max={todayIso()}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="note">Note <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea
              id="note"
              placeholder="e.g. Trader Joe's"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid min-w-0 gap-2">
            <Label htmlFor="attachment">Attachment <span className="text-muted-foreground">(optional)</span></Label>
            <input
              ref={fileInputRef}
              id="attachment"
              type="file"
              accept={ATTACHMENT_ACCEPT}
              className="sr-only"
              onChange={handleFileChange}
            />
            {attachmentData ? (
              <div className="flex min-w-0 items-center gap-3 rounded-md border border-border bg-muted/40 p-2">
                {attachmentData.startsWith('data:image/') ? (
                  <img
                    src={attachmentData}
                    alt={attachmentName}
                    className="size-10 shrink-0 rounded object-cover"
                  />
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                    <FileText className="size-5" />
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-sm">{attachmentName}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  aria-label="Remove attachment"
                  onClick={handleRemoveAttachment}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="justify-start text-muted-foreground"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="mr-2 size-4" />
                Attach a receipt
              </Button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <LoaderCircle className="mr-2 size-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Add expense'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
