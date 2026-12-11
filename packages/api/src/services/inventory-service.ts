import type {
  InventoryCreate, InventoryResponse, InventorySelector, InventorySummary, InventoryUpdate,
  KeyBatchImportRequest,
  KeyImportResponse,
  KeyResponse,
  KeyStatsResponse,
  KeyUpdate,
} from '@workspace/domain/schemas/inventory'

export interface ListKeysParams {
  inventoryId?: string
  status?: string
  replacementOnly?: boolean
}

export interface InventoryService {
  listInventories(view?: 'selector'): Promise<InventorySelector[]>
  listInventories(view: 'summary'): Promise<InventorySummary[]>
  createInventory(payload: InventoryCreate): Promise<InventoryResponse>
  updateInventory(inventoryId: string, payload: InventoryUpdate): Promise<InventoryResponse>
  deleteInventory(inventoryId: string): Promise<void>
  importKeys(payload: KeyBatchImportRequest): Promise<KeyImportResponse>
  getStats(inventoryId?: string): Promise<KeyStatsResponse[]>
  listKeys(params?: ListKeysParams): Promise<KeyResponse[]>
  getKey(keyId: string): Promise<KeyResponse>
  updateKey(keyId: string, payload: KeyUpdate): Promise<KeyResponse>
}

