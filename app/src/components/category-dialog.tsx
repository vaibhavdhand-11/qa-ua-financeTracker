import * as React from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { COLOR_TOKENS, CATEGORY_ICONS, colorVar } from '@/lib/constants'
import { iconFor } from '@/components/category-icon'
import { useCreateCategory, useUpdateCategory } from '@/data'
import type { Category } from '@/data'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  category?: Category | null
  existingNames: string[]
}

export function CategoryDialog({ open, onOpenChange, category, existingNames }: Props) {
  const isEdit = !!category
  const { createCategory, isPending: creating } = useCreateCategory()
  const { updateCategory, isPending: updating } = useUpdateCategory()
  const isPending = creating || updating

  const [name, setName] = React.useState('')
  const [color, setColor] = React.useState<string>(COLOR_TOKENS[0])
  const [icon, setIcon] = React.useState<string>(CATEGORY_ICONS[0])
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    setError(null)
    if (category) {
      setName(category.name)
      setColor(category.color)
      setIcon(category.icon)
    } else {
      setName('')
      setColor(COLOR_TOKENS[0])
      setIcon(CATEGORY_ICONS[0])
    }
  }, [open, category])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Enter a category name.')
      return
    }
    const clash = existingNames
      .filter((n) => n.toLowerCase() !== (category?.name.toLowerCase() ?? ''))
      .some((n) => n.toLowerCase() === trimmed.toLowerCase())
    if (clash) {
      setError('A category with this name already exists.')
      return
    }
    try {
      if (category) {
        await updateCategory(category, { name: trimmed, color, icon })
        toast.success('Category updated')
      } else {
        await createCategory({ name: trimmed, color, icon })
        toast.success('Category created')
      }
      onOpenChange(false)
    } catch {
      toast.error('Something went wrong. Please try again.')
    }
  }

  const PreviewIcon = iconFor(icon)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {isEdit ? 'Edit category' : 'New category'}
          </DialogTitle>
          <DialogDescription>Name it, pick a color and an icon.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-5">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: `color-mix(in srgb, ${colorVar(color)} 18%, transparent)`,
                color: colorVar(color),
              }}
            >
              <PreviewIcon className="size-5" />
            </span>
            <div className="grid flex-1 gap-1.5">
              <Label htmlFor="cat-name">Name</Label>
              <Input
                id="cat-name"
                autoFocus
                placeholder="e.g. Groceries"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_TOKENS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setColor(t)}
                  aria-label={t}
                  className={cn(
                    'size-8 rounded-full ring-offset-2 ring-offset-card transition-transform hover:scale-110',
                    color === t && 'ring-2 ring-ring',
                  )}
                  style={{ backgroundColor: colorVar(t) }}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Icon</Label>
            <div className="grid grid-cols-10 gap-1.5">
              {CATEGORY_ICONS.map((name) => {
                const Icon = iconFor(name)
                const active = icon === name
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setIcon(name)}
                    aria-label={name}
                    className={cn(
                      'flex aspect-square items-center justify-center rounded-md border transition-colors',
                      active
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Icon className="size-4" />
                  </button>
                )
              })}
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <LoaderCircle className="mr-2 size-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create category'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
