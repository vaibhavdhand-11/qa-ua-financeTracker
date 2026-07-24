import { useQueryClient } from '@tanstack/react-query'
import {
  useSearchEntities,
  useCreateEntity,
  useUpdateEntity,
  useDeleteEntity,
} from '@unifyapps/app-builder-sdk/hooks/object'
import { EXPENSE_ENTITY, MAX_RECORDS } from '@/lib/constants'
import type { Expense, ExpenseInput } from '@/data/types'

type Leaf = { field: string; op: string; values: (string | number)[] }
type Compound = { op: 'AND' | 'OR'; values: (Leaf | Compound)[] }
type Filter = Leaf | Compound

export type ExpenseQuery = {
  filter?: Filter
  sortField?: 'date' | 'amount'
  sortOrder?: 'ASC' | 'DESC'
}

function mapExpenses(objects: { id?: string; properties?: Record<string, any> }[]): Expense[] {
  return objects.map((e) => {
    const p = (e.properties ?? {}) as Record<string, any>
    return {
      id: e.id!,
      amount: p.amount,
      categoryId: p.categoryId,
      date: p.date,
      note: p.note ?? '',
      attachmentName: p.attachmentName ?? '',
      attachmentData: p.attachmentData ?? '',
      createdAt: p.createdAt,
    }
  })
}

function invalidate(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['entities', EXPENSE_ENTITY] })
}

// All expenses (bounded), sorted by date desc — the source for analytics + the table.
// Server-side filter is applied when provided (Transactions screen).
export function useExpenses(query: ExpenseQuery = {}) {
  const sortField = query.sortField ?? 'date'
  const sortOrder = query.sortOrder ?? 'DESC'
  const { data, isLoading, error } = useSearchEntities(EXPENSE_ENTITY, {
    ...(query.filter ? { filter: query.filter as any } : {}),
    sorts: [{ field: `properties.${sortField}`, order: sortOrder }],
    page: { offset: 0, limit: MAX_RECORDS },
  })
  return { expenses: mapExpenses(data?.objects ?? []), isLoading, error }
}

export function useCreateExpense() {
  const create = useCreateEntity()
  const qc = useQueryClient()
  return {
    createExpense: (input: ExpenseInput) =>
      create.mutateAsync({
        data: { entityType: EXPENSE_ENTITY, properties: { ...input, createdAt: new Date().toISOString() } },
      }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: create.isPending,
  }
}

export function useUpdateExpense() {
  const update = useUpdateEntity()
  const qc = useQueryClient()
  return {
    updateExpense: (expense: Expense, input: ExpenseInput) =>
      update.mutateAsync({
        data: {
          id: expense.id,
          entityType: EXPENSE_ENTITY,
          properties: { ...input, createdAt: expense.createdAt },
        },
      }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: update.isPending,
  }
}

export function useDeleteExpense() {
  const remove = useDeleteEntity()
  const qc = useQueryClient()
  return {
    deleteExpense: (id: string) =>
      remove.mutateAsync({ entityType: EXPENSE_ENTITY, entityId: id }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: remove.isPending,
  }
}

// Reassign every expense of one category to another (used before category delete).
export function useReassignExpenses() {
  const update = useUpdateEntity()
  const qc = useQueryClient()
  return {
    reassignExpenses: async (expenses: Expense[], toCategoryId: string) => {
      for (const exp of expenses) {
        await update.mutateAsync({
          data: {
            id: exp.id,
            entityType: EXPENSE_ENTITY,
            properties: {
              amount: exp.amount,
              categoryId: toCategoryId,
              date: exp.date,
              note: exp.note,
              attachmentName: exp.attachmentName,
              attachmentData: exp.attachmentData,
              createdAt: exp.createdAt,
            },
          },
        })
      }
      invalidate(qc)
    },
  }
}
