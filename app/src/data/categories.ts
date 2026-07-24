import { useQueryClient } from '@tanstack/react-query'
import {
  useSearchEntities,
  useCreateEntity,
  useUpdateEntity,
  useDeleteEntity,
} from '@unifyapps/app-builder-sdk/hooks/object'
import { CATEGORY_ENTITY, MAX_RECORDS } from '@/lib/constants'
import type { Category, CategoryInput } from '@/data/types'

function invalidate(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['entities', CATEGORY_ENTITY] })
}

export function useCategories() {
  const { data, isLoading, error } = useSearchEntities(CATEGORY_ENTITY, {
    sorts: [{ field: 'properties.createdAt', order: 'ASC' }],
    page: { offset: 0, limit: MAX_RECORDS },
  })
  const categories: Category[] = (data?.objects ?? []).map((e) => {
    const p = (e.properties ?? {}) as Record<string, any>
    return {
      id: e.id!,
      name: p.name,
      color: p.color,
      icon: p.icon,
      createdAt: p.createdAt,
    }
  })
  return { categories, isLoading, error }
}

export function useCreateCategory() {
  const create = useCreateEntity()
  const qc = useQueryClient()
  return {
    createCategory: (input: CategoryInput) =>
      create.mutateAsync({
        data: { entityType: CATEGORY_ENTITY, properties: { ...input, createdAt: new Date().toISOString() } },
      }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: create.isPending,
  }
}

export function useUpdateCategory() {
  const update = useUpdateEntity()
  const qc = useQueryClient()
  return {
    updateCategory: (category: Category, input: CategoryInput) =>
      update.mutateAsync({
        data: {
          id: category.id,
          entityType: CATEGORY_ENTITY,
          properties: { ...input, createdAt: category.createdAt },
        },
      }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: update.isPending,
  }
}

export function useDeleteCategory() {
  const remove = useDeleteEntity()
  const qc = useQueryClient()
  return {
    deleteCategory: (id: string) =>
      remove.mutateAsync({ entityType: CATEGORY_ENTITY, entityId: id }).then((r) => {
        invalidate(qc)
        return r
      }),
    isPending: remove.isPending,
  }
}
