import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { currentMonthKey } from '@/lib/format'

// UI-only state. Domain data lives in the backend (see @/data).

export type SortField = 'date' | 'amount'
export type SortOrder = 'asc' | 'desc'

type TransactionFilters = {
  search: string
  categoryIds: string[]
  from: string | null
  to: string | null
  minAmount: string
  maxAmount: string
  sortField: SortField
  sortOrder: SortOrder
}

export const EMPTY_FILTERS: TransactionFilters = {
  search: '',
  categoryIds: [],
  from: null,
  to: null,
  minAmount: '',
  maxAmount: '',
  sortField: 'date',
  sortOrder: 'desc',
}

type UiState = {
  theme: 'dark' | 'light'
  toggleTheme: () => void

  selectedMonth: string
  setSelectedMonth: (m: string) => void

  filters: TransactionFilters
  setFilter: <K extends keyof TransactionFilters>(key: K, value: TransactionFilters[K]) => void
  clearFilters: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      // Ledger's identity is a dark, evening-review surface — dark is the default;
      // light stays available via the header toggle.
      theme: 'dark',
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      selectedMonth: currentMonthKey(),
      setSelectedMonth: (m) => set({ selectedMonth: m }),

      filters: EMPTY_FILTERS,
      setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
      clearFilters: () => set({ filters: EMPTY_FILTERS }),
    }),
    { name: 'ledger-ui-v2', partialize: (s) => ({ theme: s.theme }) },
  ),
)
