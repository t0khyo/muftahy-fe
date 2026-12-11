import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getInventoryService } from '@workspace/api/factory'
import type {
  KeyBatchImportRequest,
  InventoryCreate,
  InventoryUpdate,
  KeyUpdate,
} from '@workspace/domain/schemas/inventory'
import type { ListKeysParams } from '@workspace/api/services/inventory-service'
import type { FeedbackDescriptor } from '../../../lib/api-feedback'
import { useAdminMutation } from '../../../hooks/use-admin-mutation'
import { dashboardKeys } from '../../dashboard/hooks/use-admin-dashboard'
import { adminOrderKeys } from '../../orders/hooks/use-admin-orders'
import { adminProductKeys } from '../../products/hooks/use-admin-products'

export const inventoryKeys = {
  all: ['admin', 'inventory'] as const,
  pools: (view: 'selector' | 'summary') => [...inventoryKeys.all, 'pools', view] as const,
  stats: (inventoryId?: string) => [...inventoryKeys.all, 'stats', { inventoryId }] as const,
  keys: (params?: ListKeysParams) => [...inventoryKeys.all, 'keys', params] as const,
  detail: (id: string) => [...inventoryKeys.all, 'detail', id] as const,
}

export function useInventories() {
  const service = getInventoryService()
  return useQuery({
    queryKey: inventoryKeys.pools('selector'),
    queryFn: () => service.listInventories(),
  })
}

export function useInventorySummaries(options?: { refreshOnMount?: boolean }) {
  const service = getInventoryService()
  return useQuery({
    queryKey: inventoryKeys.pools('summary'),
    queryFn: () => service.listInventories('summary'),
    refetchOnMount: options?.refreshOnMount ? 'always' : undefined,
  })
}

function useRefreshInventoryConsumers() {
  const queryClient = useQueryClient()
  return () => Promise.all([
    queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.preorders() }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.overview() }),
    queryClient.invalidateQueries({ queryKey: adminOrderKeys.all }),
    queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
  ])
}

export function useCreateInventory() {
  const service = getInventoryService()
  const refresh = useRefreshInventoryConsumers()

  return useAdminMutation({
    mutationFn: (payload: InventoryCreate) => service.createInventory(payload),
    onSuccess: refresh,
    feedback: { successKey: 'admin:inventoryModule.poolCreated', errorMode: 'inline' },
  })
}

export function useUpdateInventory() {
  const service = getInventoryService()
  const refresh = useRefreshInventoryConsumers()

  return useAdminMutation({
    mutationFn: ({ id, payload }: { id: string; payload: InventoryUpdate }) =>
      service.updateInventory(id, payload),
    onSuccess: refresh,
    feedback: { successKey: 'admin:inventoryModule.poolUpdated', errorMode: 'inline' },
  })
}

export function useDeleteInventory() {
  const service = getInventoryService()
  const refresh = useRefreshInventoryConsumers()

  return useAdminMutation({
    mutationFn: (id: string) => service.deleteInventory(id),
    onSuccess: refresh,
    feedback: { successKey: 'admin:inventoryModule.poolDeleted', errorMode: 'inline' },
  })
}

export function useInventoryStats(inventoryId?: string) {
  const service = getInventoryService()
  return useQuery({
    queryKey: inventoryKeys.stats(inventoryId),
    queryFn: () => service.getStats(inventoryId),
  })
}

export function useKeyList(params?: ListKeysParams) {
  const service = getInventoryService()
  return useQuery({
    queryKey: inventoryKeys.keys(params),
    queryFn: () => service.listKeys(params),
  })
}

export function useKeyDetail(keyId: string) {
  const service = getInventoryService()
  return useQuery({
    queryKey: inventoryKeys.detail(keyId),
    queryFn: () => service.getKey(keyId),
    enabled: Boolean(keyId),
  })
}

export function useKeyBatchImport(options?: { errorMode?: 'toast' | 'inline' }) {
  const refresh = useRefreshInventoryConsumers()
  const service = getInventoryService()

  return useAdminMutation({
    mutationFn: (payload: KeyBatchImportRequest) => service.importKeys(payload),
    onSuccess: refresh,
    feedback: {
      errorMode: options?.errorMode,
      suppressRawErrorMessage: true,
      getSuccessFeedback: (res): FeedbackDescriptor | null => {
        if (res.failed_count === 0) {
          return { key: 'admin:feedback.keysImportedSuccess', params: { count: res.successful_count } }
        }
        if (res.successful_count === 0) {
          return {
            key: 'admin:feedback.keysImportNone',
            params: { failed: res.failed_count },
            variant: 'warning',
          }
        }
        return {
          key: 'admin:feedback.keysImportedPartial',
          params: { imported: res.successful_count, failed: res.failed_count },
          variant: 'warning',
        }
      },
    },
  })
}

export function useKeyUpdate(options?: { errorMode?: 'toast' | 'inline' }) {
  const queryClient = useQueryClient()
  const refresh = useRefreshInventoryConsumers()
  const service = getInventoryService()

  return useAdminMutation({
    mutationFn: ({ keyId, payload }: { keyId: string; payload: KeyUpdate }) =>
      service.updateKey(keyId, payload),
    onSuccess: (updatedKey) => {
      queryClient.setQueryData(inventoryKeys.detail(updatedKey.id), updatedKey)
      return refresh()
    },
    feedback: {
      successKey: 'admin:inventoryModule.updateSuccess',
      errorMode: options?.errorMode,
      suppressRawErrorMessage: true,
    },
  })
}
