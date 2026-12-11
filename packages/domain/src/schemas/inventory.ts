import { z } from 'zod'
import { decimalStringSchema } from './common'

export const inventorySelectorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
})

export const inventoryResponseSchema = inventorySelectorSchema.extend({
  description: z.string().nullable(),
})

export const inventorySummarySchema = inventoryResponseSchema.extend({
  linked_products: z.array(inventorySelectorSchema),
  available_count: z.number().int().nonnegative(),
  replacement_only_available_count: z.number().int().nonnegative(),
  sold_count: z.number().int().nonnegative(),
  reported_count: z.number().int().nonnegative(),
  replaced_count: z.number().int().nonnegative(),
  cancelled_count: z.number().int().nonnegative(),
  net_available: z.number().int().nonnegative(),
  waiting_preorder_count: z.number().int().nonnegative(),
})

export const inventoryCreateSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().nullable().optional(),
})

export const inventoryUpdateSchema = inventoryCreateSchema.partial()

export type InventorySelector = z.infer<typeof inventorySelectorSchema>
export type InventoryResponse = z.infer<typeof inventoryResponseSchema>
export type InventorySummary = z.infer<typeof inventorySummarySchema>
export type InventoryCreate = z.input<typeof inventoryCreateSchema>
export type InventoryUpdate = z.input<typeof inventoryUpdateSchema>

export const keyBatchImportRequestSchema = z.object({
  inventory_id: z.string().uuid(),
  total_cost_usd: z.coerce.number().positive(),
  serials: z.array(z.string().trim().min(1)).min(1).max(500),
  replacement_only: z.boolean().default(false),
})

export type KeyBatchImportRequest = z.infer<typeof keyBatchImportRequestSchema>

export const keyImportResultItemSchema = z.object({
  id: z.string().uuid().optional(),
  serial: z.string(),
  status: z.string().optional(),
  replacement_only: z.boolean().optional(),
  cost_usd: decimalStringSchema.optional(),
}).passthrough()

export type KeyImportResultItem = z.infer<typeof keyImportResultItemSchema>

export const keyImportErrorItemSchema = z.object({
  serial: z.string(),
  error_code: z.string(),
  error_message: z.string(),
})

export type KeyImportErrorItem = z.infer<typeof keyImportErrorItemSchema>

export const keyImportResponseSchema = z.object({
  total_submitted: z.number().int().nonnegative(),
  successful_count: z.number().int().nonnegative(),
  failed_count: z.number().int().nonnegative(),
  imported_keys: z.array(keyImportResultItemSchema),
  failures: z.array(keyImportErrorItemSchema),
})

export type KeyImportResponse = z.infer<typeof keyImportResponseSchema>

export const keyResponseSchema = z.object({
  id: z.string().uuid(),
  inventory_id: z.string().uuid(),
  inventory_name: z.string().min(1),
  serial: z.string().min(1),
  status: z.enum(['available', 'reserved', 'sold', 'reported', 'replaced', 'cancelled']),
  replacement_only: z.boolean().default(false),
  cancel_reason: z.string().nullable().optional(),
  cost_usd: decimalStringSchema,
  created_at: z.string().min(1),
})

export type KeyResponse = z.infer<typeof keyResponseSchema>

export const keyListResponseSchema = z.array(keyResponseSchema)
export type KeyListResponse = z.infer<typeof keyListResponseSchema>

export const keyUpdateSchema = z.object({
  status: z.enum(['available', 'cancelled', 'reported']).optional(),
  replacement_only: z.boolean().optional(),
  cancel_reason: z.string().nullable().optional(),
})

export type KeyUpdate = z.infer<typeof keyUpdateSchema>

export const keyStatsResponseSchema = z.object({
  inventory_id: z.string().uuid(),
  inventory_name: z.string().min(1),
  available_count: z.number().int().nonnegative(),
  sold_count: z.number().int().nonnegative(),
  reported_count: z.number().int().nonnegative(),
  replaced_count: z.number().int().nonnegative(),
  cancelled_count: z.number().int().nonnegative(),
})

export type KeyStatsResponse = z.infer<typeof keyStatsResponseSchema>
export const keyStatsListSchema = z.array(keyStatsResponseSchema)
export type KeyStatsList = z.infer<typeof keyStatsListSchema>

