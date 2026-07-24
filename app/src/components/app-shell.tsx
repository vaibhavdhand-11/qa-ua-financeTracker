import * as React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, ReceiptText, TrendingUp, Tags, Plus, Wallet, Menu, Moon, Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { CURRENCIES } from '@/lib/constants'
import { useUiStore } from '@/lib/store'
import { useCategories, useSettings, useUpdateCurrency } from '@/data'
import { ExpenseDialog } from '@/components/expense-dialog'
import type { Category, Expense } from '@/data'

type DialogController = {
  addExpense: () => void
  editExpense: (expense: Expense) => void
}

const ExpenseDialogContext = React.createContext<DialogController | null>(null)

export function useExpenseDialog(): DialogController {
  const ctx = React.useContext(ExpenseDialogContext)
  if (!ctx) throw new Error('useExpenseDialog must be used within AppShell')
  return ctx
}

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText, end: false },
  { to: '/trends', label: 'Trends', icon: TrendingUp, end: false },
  { to: '/categories', label: 'Categories', icon: Tags, end: false },
] as const

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="grid gap-1">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
            )
          }
        >
          <item.icon className="size-4 shrink-0" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-3">
      <span className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Wallet className="size-4" />
      </span>
      <span className="font-heading text-lg font-semibold tracking-tight">Ledger</span>
    </div>
  )
}

function ThemeToggle() {
  const theme = useUiStore((s) => s.theme)
  const toggle = useUiStore((s) => s.toggleTheme)
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  )
}

function CurrencyPicker() {
  const { settings, currency } = useSettings()
  const { updateCurrency } = useUpdateCurrency()
  if (!settings) return null
  return (
    <Select value={currency} onValueChange={(v) => updateCurrency(settings, v)}>
      <SelectTrigger className="h-9 w-[92px]" aria-label="Currency">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CURRENCIES.map((c) => (
          <SelectItem key={c} value={c}>{c}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function AppShell() {
  const theme = useUiStore((s) => s.theme)
  const { categories } = useCategories()

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Expense | null>(null)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  // Apply the theme class to <html> so tokens resolve.
  React.useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const controller = React.useMemo<DialogController>(
    () => ({
      addExpense: () => {
        setEditing(null)
        setDialogOpen(true)
      },
      editExpense: (expense) => {
        setEditing(expense)
        setDialogOpen(true)
      },
    }),
    [],
  )

  return (
    <ExpenseDialogContext.Provider value={controller}>
      <div className="min-h-screen bg-background text-foreground">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
          <div className="flex h-16 items-center">
            <Brand />
          </div>
          <div className="flex-1 px-3 py-2">
            <NavItems />
          </div>
          <div className="px-6 pb-5 pt-3">
            <Button className="w-full" onClick={controller.addExpense}>
              <Plus className="mr-1.5 size-4" /> Add expense
            </Button>
          </div>
        </aside>

        {/* Main column */}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-8">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-sidebar p-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="flex h-16 items-center">
                  <Brand />
                </div>
                <div className="px-3 py-2">
                  <NavItems onNavigate={() => setMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            <div className="flex flex-1 items-center justify-end gap-2">
              <CurrencyPicker />
              <ThemeToggle />
              <Button size="sm" className="lg:hidden" onClick={controller.addExpense}>
                <Plus className="size-4" />
                <span className="sr-only">Add expense</span>
              </Button>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
            <Outlet />
          </main>
        </div>

        <ExpenseDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          categories={categories as Category[]}
          expense={editing}
        />
      </div>
    </ExpenseDialogContext.Provider>
  )
}
