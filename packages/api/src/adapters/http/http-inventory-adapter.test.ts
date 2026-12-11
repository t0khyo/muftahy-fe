import { describe, expect, it, vi } from 'vitest'
import type { NativeFetchClient } from './fetch-client'
import { HttpInventoryAdapter } from './http-inventory-adapter'

describe('HttpInventoryAdapter', () => {
  const createMockClient = (responseData: unknown): NativeFetchClient => {
    return {
      request: vi.fn().mockResolvedValue(responseData),
    } as unknown as NativeFetchClient
  }

  it('uses separate selector and summary payloads', async () => {
    const selector = { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', name: 'Retail' }
    const summary = {
      ...selector, description: null,
      linked_products: [{ id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', name: 'Windows 11 Pro' }],
      available_count: 10, replacement_only_available_count: 1, sold_count: 9,
      reported_count: 0, replaced_count: 0, cancelled_count: 0, net_available: 8,
      waiting_preorder_count: 2,
    }
    const client = createMockClient([summary])
    const adapter = new HttpInventoryAdapter(client)
    expect(await adapter.listInventories()).toEqual([selector])
    expect(await adapter.listInventories('summary')).toEqual([summary])
    expect(client.request).toHaveBeenNthCalledWith(1, '/inventories', { method: 'GET' })
    expect(client.request).toHaveBeenNthCalledWith(2, '/inventories?view=summary', { method: 'GET' })
    await expect(new HttpInventoryAdapter(createMockClient([selector])).listInventories('summary')).rejects.toThrow()
  })

  it('preserves omitted and cleared descriptions in pool writes', async () => {
    const pool = { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', name: 'Retail', description: null }
    const client = createMockClient(pool)
    const adapter = new HttpInventoryAdapter(client)
    await adapter.createInventory({ name: 'Retail' })
    await adapter.updateInventory(pool.id, { name: 'New name' })
    await adapter.updateInventory(pool.id, { description: null })
    await adapter.deleteInventory(pool.id)
    expect(client.request).toHaveBeenNthCalledWith(1, '/inventories', {
      method: 'POST', body: { name: 'Retail' },
    })
    expect(client.request).toHaveBeenNthCalledWith(2, `/inventories/${pool.id}`, {
      method: 'PATCH', body: { name: 'New name' },
    })
    expect(client.request).toHaveBeenNthCalledWith(3, `/inventories/${pool.id}`, {
      method: 'PATCH', body: { description: null },
    })
    expect(client.request).toHaveBeenNthCalledWith(4, `/inventories/${pool.id}`, { method: 'DELETE' })
  })

  it('imports batch keys', async () => {
    const mockResponse = {
      total_submitted: 1,
      successful_count: 1,
      failed_count: 0,
      imported_keys: [{ serial: 'KEY-1234', cost_usd: '10.00' }],
      failures: [],
    }
    const client = createMockClient(mockResponse)
    const adapter = new HttpInventoryAdapter(client)

    const result = await adapter.importKeys({
      inventory_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      total_cost_usd: 10,
      serials: ['KEY-1234'],
      replacement_only: false,
    })

    expect(client.request).toHaveBeenCalledWith('/keys/import', {
      method: 'POST',
      body: expect.objectContaining({ total_cost_usd: 10 }),
    })
    expect(result.successful_count).toBe(1)
  })

  it('fetches inventory stats with optional inventory filter', async () => {
    const mockStats = [
      {
        inventory_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        inventory_name: 'Windows 11 Pro',
        available_count: 10,
        sold_count: 50,
        reported_count: 1,
        replaced_count: 1,
        cancelled_count: 0,
      },
    ]
    const client = createMockClient(mockStats)
    const adapter = new HttpInventoryAdapter(client)

    const result = await adapter.getStats('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11')
    expect(client.request).toHaveBeenCalledWith(
      '/keys/stats?inventory_id=a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      { method: 'GET' },
    )
    expect(result[0].available_count).toBe(10)
  })

  it('updates key status', async () => {
    const mockKey = {
      id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
      inventory_id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      inventory_name: 'Windows 11 Pro',
      serial: 'KEY-1234',
      status: 'cancelled',
      replacement_only: false,
      cancel_reason: 'Supplier recalled',
      cost_usd: 10.0,
      created_at: '2026-11-20T10:00:00Z',
    }
    const client = createMockClient(mockKey)
    const adapter = new HttpInventoryAdapter(client)

    const result = await adapter.updateKey('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', {
      status: 'cancelled',
      cancel_reason: 'Supplier recalled',
    })

    expect(client.request).toHaveBeenCalledWith('/keys/b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', {
      method: 'PATCH',
      body: { status: 'cancelled', cancel_reason: 'Supplier recalled' },
    })
    expect(result.status).toBe('cancelled')
    expect(result.cost_usd).toBe('10.00')
  })
})

