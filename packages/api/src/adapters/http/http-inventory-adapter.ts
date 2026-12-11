import {
  type InventoryCreate, type InventoryResponse, type InventorySelector, type InventorySummary,
  type InventoryUpdate, inventoryResponseSchema, inventorySelectorSchema, inventorySummarySchema,
  type KeyBatchImportRequest,
  type KeyImportResponse,
  type KeyResponse,
  type KeyStatsResponse,
  type KeyUpdate,
  keyImportResponseSchema,
  keyListResponseSchema,
  keyResponseSchema,
  keyStatsListSchema,
} from '@workspace/domain/schemas/inventory'
import type { InventoryService, ListKeysParams } from '../../services/inventory-service'
import type { NativeFetchClient } from './fetch-client'

export class HttpInventoryAdapter implements InventoryService {
  private readonly client: NativeFetchClient

  constructor(client: NativeFetchClient) {
    this.client = client
  }

  listInventories(view?: 'selector'): Promise<InventorySelector[]>
  listInventories(view: 'summary'): Promise<InventorySummary[]>
  async listInventories(view: 'selector' | 'summary' = 'selector'): Promise<InventorySelector[]> {
    const raw = await this.client.request<unknown>(view === 'summary' ? '/inventories?view=summary' : '/inventories', {
      method: 'GET',
    })
    return view === 'summary' ? inventorySummarySchema.array().parse(raw) : inventorySelectorSchema.array().parse(raw)
  }

  async createInventory(payload: InventoryCreate): Promise<InventoryResponse> {
    const raw = await this.client.request<unknown>('/inventories', { method: 'POST', body: payload })
    return inventoryResponseSchema.parse(raw)
  }

  async updateInventory(inventoryId: string, payload: InventoryUpdate): Promise<InventoryResponse> {
    const raw = await this.client.request<unknown>(`/inventories/${inventoryId}`, {
      method: 'PATCH', body: payload,
    })
    return inventoryResponseSchema.parse(raw)
  }

  async deleteInventory(inventoryId: string): Promise<void> {
    await this.client.request<void>(`/inventories/${inventoryId}`, { method: 'DELETE' })
  }

  async importKeys(payload: KeyBatchImportRequest): Promise<KeyImportResponse> {
    const raw = await this.client.request<unknown>('/keys/import', {
      method: 'POST',
      body: payload,
    })
    return keyImportResponseSchema.parse(raw)
  }

  async getStats(inventoryId?: string): Promise<KeyStatsResponse[]> {
    const qs = inventoryId ? `?inventory_id=${encodeURIComponent(inventoryId)}` : ''
    const raw = await this.client.request<unknown>(`/keys/stats${qs}`, {
      method: 'GET',
    })
    return keyStatsListSchema.parse(raw)
  }

  async listKeys(params?: ListKeysParams): Promise<KeyResponse[]> {
    const sp = new URLSearchParams()
    if (params?.inventoryId) sp.set('inventory_id', params.inventoryId)
    if (params?.status) sp.set('status', params.status)
    if (params?.replacementOnly !== undefined) {
      sp.set('replacement_only', String(params.replacementOnly))
    }
    const qs = sp.toString() ? `?${sp.toString()}` : ''

    const raw = await this.client.request<unknown>(`/keys${qs}`, {
      method: 'GET',
    })
    return keyListResponseSchema.parse(raw)
  }

  async getKey(keyId: string): Promise<KeyResponse> {
    const raw = await this.client.request<unknown>(`/keys/${keyId}`, {
      method: 'GET',
    })
    return keyResponseSchema.parse(raw)
  }

  async updateKey(keyId: string, payload: KeyUpdate): Promise<KeyResponse> {
    const raw = await this.client.request<unknown>(`/keys/${keyId}`, {
      method: 'PATCH',
      body: payload,
    })
    return keyResponseSchema.parse(raw)
  }
}

