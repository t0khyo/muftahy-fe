import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import * as apiFactory from '@workspace/api/factory'
import type { InventoryService } from '@workspace/api/services/inventory-service'
import type { ProductService } from '@workspace/api/services/product-service'
import type { InventorySummary } from '@workspace/domain/schemas/inventory'
import { i18n } from '@workspace/i18n/config'
import { createAdminQueryClient } from '../app/query-client'
import { AdminInventoryRoute } from './admin-inventory-route'

const pool: InventorySummary = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Retail Pool',
  description: null,
  linked_products: [],
  available_count: 0,
  net_available: 0,
  replacement_only_available_count: 0,
  waiting_preorder_count: 0,
  sold_count: 0,
  reported_count: 0,
  replaced_count: 0,
  cancelled_count: 0,
}
const productId = '22222222-2222-4222-8222-222222222222'
const deletedPoolId = '33333333-3333-4333-8333-333333333333'

function CurrentRoute() {
  const { search } = useLocation()
  return <output aria-label="Query parameters">{search}</output>
}

function renderInventory(path: string) {
  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={createAdminQueryClient()}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/:lang/inventory" element={<><CurrentRoute /><AdminInventoryRoute /></>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nextProvider>,
  )
}

function mockInventory(overrides: Partial<InventoryService> = {}) {
  const listKeys = vi.fn().mockResolvedValue([])
  vi.spyOn(apiFactory, 'getInventoryService').mockReturnValue({
    listInventories: vi.fn().mockResolvedValue([pool]),
    listKeys,
    ...overrides,
  } as unknown as InventoryService)
  return listKeys
}

describe('Inventory pool management', () => {
  afterEach(async () => {
    vi.restoreAllMocks()
    await i18n.changeLanguage('en')
  })

  it.each([
    { lang: 'en', side: 'right', poolLabel: 'Inventory pool' },
    { lang: 'ar', side: 'left', poolLabel: 'مجموعة المخزون' },
  ])('resolves a legacy product link before opening import in $lang', async ({ lang, side, poolLabel }) => {
    await i18n.changeLanguage(lang)
    const listKeys = mockInventory()
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getProductById: vi.fn().mockResolvedValue({ inventory_id: pool.id }),
    } as unknown as ProductService)

    renderInventory(`/${lang}/inventory?product=${productId}&import=1`)
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveAttribute('data-side', side)
    expect(within(dialog).getByRole('combobox', { name: poolLabel })).toHaveTextContent(pool.name)
    expect(listKeys).toHaveBeenLastCalledWith(expect.objectContaining({ inventoryId: pool.id }))
    await waitFor(() => expect(screen.getByLabelText('Query parameters')).toHaveTextContent(`inventory=${pool.id}`))
  })

  it.each([
    `?inventory=${deletedPoolId}&import=1`,
    `?product=${productId}&import=1`,
  ])('clears an invalid import link %s', async (query) => {
    mockInventory()
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getProductById: vi.fn().mockResolvedValue({ inventory_id: null }),
    } as unknown as ProductService)

    renderInventory(`/en/inventory${query}`)
    await waitFor(() => expect(screen.getByLabelText('Query parameters')).toBeEmptyDOMElement())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Import Keys' })[0]).toBeEnabled()
  })

  it('keeps the Arabic delete conflict visible in the dialog', async () => {
    await i18n.changeLanguage('ar')
    const remove = vi.fn().mockRejectedValue(new ApiClientError(409, 'INVENTORY_IN_USE', 'Inventory has an import'))
    mockInventory({ deleteInventory: remove })

    renderInventory('/ar/inventory')
    fireEvent.click(await screen.findByRole('button', { name: 'حذف المجموعة' }))
    const dialog = await screen.findByRole('alertdialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'حذف المجموعة' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('لا يمكن حذف هذه المجموعة')
    expect(remove).toHaveBeenCalledWith(pool.id)
    expect(dialog).toBeInTheDocument()
  })
})
