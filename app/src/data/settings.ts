import { useQueryClient } from '@tanstack/react-query'
import { useSearchEntities, useUpdateEntity } from '@unifyapps/app-builder-sdk/hooks/object'
import { SETTINGS_ENTITY } from '@/lib/constants'
import type { Settings } from '@/data/types'

export function useSettings() {
  const { data, isLoading, error } = useSearchEntities(SETTINGS_ENTITY, {
    sorts: [{ field: 'properties.currency', order: 'ASC' }],
    page: { offset: 0, limit: 5 },
  })
  const first = data?.objects?.[0]
  const settings: Settings | null = first
    ? { id: first.id!, currency: ((first.properties ?? {}) as Record<string, any>).currency }
    : null
  return { settings, currency: settings?.currency ?? 'USD', isLoading, error }
}

export function useUpdateCurrency() {
  const update = useUpdateEntity()
  const qc = useQueryClient()
  return {
    updateCurrency: (settings: Settings, currency: string) =>
      update.mutateAsync({
        data: { id: settings.id, entityType: SETTINGS_ENTITY, properties: { currency } },
      }).then((r) => {
        qc.invalidateQueries({ queryKey: ['entities', SETTINGS_ENTITY] })
        return r
      }),
  }
}
