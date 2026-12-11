import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import * as apiFactory from '@workspace/api/factory'
import type { AdminProductResponse, CategoryResponse } from '@workspace/domain/schemas/product'
import type { InventoryService } from '@workspace/api/services/inventory-service'
import type { ProductService } from '@workspace/api/services/product-service'
import { createAdminQueryClient } from '../../../app/query-client'
import { ProductEditorPage } from './product-editor-page'

const mockCategories: CategoryResponse[] = [
  {
    id: 'cat-1',
    name: 'Operating Systems',
    code: 'OS',
    slug: 'operating-systems',
    display_order: 0,
    is_active: true,
    product_count: 1,
  },
]

const originalPool = { id: '11111111-1111-4111-8111-111111111111', name: 'Retail Pool' }
const nextPool = { id: '22222222-2222-4222-8222-222222222222', name: 'New Pool' }

const mockProduct: AdminProductResponse = {
  inventory_id: originalPool.id,
  inventory_name: originalPool.name,
  waiting_preorders_count: 3,
  id: 'prod-123',
  name: 'Windows 11 Professional',
  slug: 'windows-11-professional',
  sku: 'OS-WIN11-PRO-RET',
  description: 'Pro edition key',
  category: mockCategories[0],
  variant: 'retail',
  base_price: '499.00',
  sale_price: '349.00',
  effective_price: '349.00',
  discount_percentage: 30,
  stock_status: 'in_stock',
  available_count: 15,
  preorder_enabled: true,
  is_active: true,
  images: [
    {
      id: 'img-1',
      file_path: 'products/prod-123/img1.webp',
      file_size: 1024,
      mime_type: 'image/webp',
      url: 'https://cdn.example.com/products/prod-123/img1.webp',
      display_order: 0,
      is_primary: true,
      created_at: '2026-01-01',
    },
  ],
}

describe('ProductEditorPage', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    vi.restoreAllMocks()
    queryClient = createAdminQueryClient()
    vi.spyOn(apiFactory, 'getInventoryService').mockReturnValue({
      listInventories: vi.fn().mockResolvedValue([originalPool, nextPool]),
    } as unknown as InventoryService)
  })

  function renderEditor(productId?: string) {
    const initialEntry = productId ? `/en/products/${productId}` : '/en/products/new'
    return render(
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
              <Route path="/:lang/products/:id" element={<ProductEditorPage productId={productId} />} />
              <Route path="/:lang/products/new" element={<ProductEditorPage />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </I18nextProvider>,
    )
  }

  it('renders creation mode with 2-column layout and validated SKU', async () => {
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
    } as unknown as ProductService)

    renderEditor()

    expect(screen.getByRole('heading', { name: 'Add Product' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Product Title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Base Price/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/SKU/i)).toBeInTheDocument()

    // Test SKU mismatch validation
    const skuInput = screen.getByLabelText(/SKU/i)
    fireEvent.change(skuInput, { target: { value: 'OFF-INVALID' } })

    await waitFor(() => {
      expect(screen.getByText(/SKU must begin with OS-/i)).toBeInTheDocument()
    })
  })

  it('renders edit mode with loaded product data and media section', async () => {
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById: vi.fn().mockResolvedValue(mockProduct),
    } as unknown as ProductService)

    renderEditor('prod-123')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Edit Product' })).toBeInTheDocument()
      expect(screen.getByDisplayValue('Windows 11 Professional')).toBeInTheDocument()
      expect(screen.getByDisplayValue('OS-WIN11-PRO-RET')).toBeInTheDocument()
    })

    // Shows stock info and link to inventory
    expect(screen.getByText(/Stock Available: 15/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Manage Keys in Inventory/i })).toBeInTheDocument()

    // Select triggers should display human-readable labels rather than raw UUIDs or lowercase keys
    const categoryTrigger = screen.getByRole('combobox', { name: /Category/i })
    expect(categoryTrigger).toHaveTextContent('Operating Systems (OS)')
    expect(categoryTrigger).not.toHaveTextContent('cat-1')

    const variantTrigger = screen.getByRole('combobox', { name: /Edition Variant/i })
    expect(variantTrigger).toHaveTextContent('Retail')
    expect(variantTrigger).not.toHaveTextContent('retail')
  })

  it('renders AdminQueryError in edit mode when initial product detail load fails', async () => {
    const getProductById = vi
      .fn()
      .mockRejectedValueOnce(new ApiClientError(404, 'PRODUCT_NOT_FOUND', 'Product not found'))
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById,
    } as unknown as ProductService)

    renderEditor('prod-missing')

    const backButton = await screen.findByRole('button', { name: /back to dashboard/i })
    expect(backButton).toBeInTheDocument()
  })

  it('displays inline FormErrorAlert on 409 conflict when saving edits', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    const updateProduct = vi
      .fn()
      .mockRejectedValueOnce(new ApiClientError(409, 'DUPLICATE_SKU', 'SKU already exists'))

    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById: vi.fn().mockResolvedValue(mockProduct),
      updateProduct,
    } as unknown as ProductService)

    renderEditor('prod-123')

    await waitFor(() => {
      expect(screen.getByDisplayValue('Windows 11 Professional')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /save product/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toBeInTheDocument()
    expect(alert).toHaveTextContent('SKU already exists')
  })

  it('binds explicit bilingual fields (name_en, name_ar, description_en, description_ar) and submits them on save', async () => {
    const updateProduct = vi.fn().mockResolvedValue(mockProduct)
    const bilingualProduct: AdminProductResponse = {
      ...mockProduct,
      name: 'ويندوز 11 برو',
      name_en: 'Windows 11 Professional',
      name_ar: 'ويندوز 11 برو',
      description: 'وصف عربي للمنتج',
      description_en: 'Pro edition key',
      description_ar: 'وصف عربي للمنتج',
    }

    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById: vi.fn().mockResolvedValue(bilingualProduct),
      updateProduct,
    } as unknown as ProductService)

    renderEditor('prod-123')

    const enTitleInput = await screen.findByLabelText(/product title/i)
    const arTitleInput = screen.getByLabelText(/arabic title/i)
    const enDescEditor = screen.getByRole('textbox', { name: /description \(english\)/i })
    const arDescEditor = screen.getByRole('textbox', { name: /arabic description/i })

    expect(enTitleInput).toHaveValue('Windows 11 Professional')
    expect(arTitleInput).toHaveValue('ويندوز 11 برو')
    expect(enDescEditor).toHaveAttribute('dir', 'ltr')
    expect(enDescEditor).toHaveTextContent('Pro edition key')
    expect(arDescEditor).toHaveAttribute('dir', 'rtl')
    expect(arDescEditor).toHaveTextContent('وصف عربي للمنتج')

    fireEvent.change(arTitleInput, { target: { value: 'ويندوز 11 محدث' } })
    fireEvent.click(screen.getByRole('button', { name: /save product/i }))

    await waitFor(() => {
      expect(updateProduct).toHaveBeenCalledWith(
        'prod-123',
        expect.objectContaining({
          name: 'Windows 11 Professional',
          name_ar: 'ويندوز 11 محدث',
          description: '<p>Pro edition key</p>',
          description_ar: '<p>وصف عربي للمنتج</p>',
        }),
      )
    })
  })

  it('normalizes empty rich-text HTML descriptions to null on save', async () => {
    const updateProduct = vi.fn().mockResolvedValue(mockProduct)
    const emptyHtmlProduct: AdminProductResponse = {
      ...mockProduct,
      description: '<p></p>',
      description_ar: '<p><br></p>',
    }

    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById: vi.fn().mockResolvedValue(emptyHtmlProduct),
      updateProduct,
    } as unknown as ProductService)

    renderEditor('prod-123')

    await screen.findByDisplayValue('Windows 11 Professional')
    fireEvent.click(screen.getByRole('button', { name: /save product/i }))

    await waitFor(() => {
      expect(updateProduct).toHaveBeenCalledWith(
        'prod-123',
        expect.objectContaining({
          description: null,
          description_ar: null,
        }),
      )
    })
  })

  it('requires an inventory for activation and preserves other fields when creating one inline', async () => {
    const createInventory = vi.fn().mockResolvedValue({ ...nextPool, description: null })
    vi.spyOn(apiFactory, 'getInventoryService').mockReturnValue({
      listInventories: vi.fn().mockResolvedValue([originalPool]),
      createInventory,
    } as unknown as InventoryService)
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
    } as unknown as ProductService)

    renderEditor()
    const title = await screen.findByLabelText(/product title/i)
    fireEvent.change(title, { target: { value: 'Unsaved product title' } })
    const activation = screen.getByRole('switch', { name: /active in store/i })
    expect(activation).not.toBeChecked()
    expect(screen.getByRole('switch', { name: /enable pre-order/i })).not.toBeChecked()
    fireEvent.click(activation)
    expect(activation).not.toBeChecked()
    expect(screen.getByRole('alert')).toHaveTextContent('Choose an inventory pool')

    const addPool = screen.getByRole('button', { name: 'Create pool' })
    fireEvent.click(addPool)
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('combobox', { name: 'Inventory pool' })).toHaveTextContent('Unassigned')
    fireEvent.click(addPool)
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('Pool name'), { target: { value: nextPool.name } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save pool' }))

    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Inventory pool' })).toHaveTextContent(nextPool.name))
    expect(title).toHaveValue('Unsaved product title')
    expect(createInventory).toHaveBeenCalledTimes(1)
    fireEvent.click(activation)
    expect(activation).toBeChecked()
  })

  it('only submits the displayed reassignment after confirmation', async () => {
    const updateProduct = vi.fn().mockResolvedValue({ ...mockProduct, inventory_id: nextPool.id, inventory_name: nextPool.name })
    vi.spyOn(apiFactory, 'getProductService').mockReturnValue({
      getAdminCategories: vi.fn().mockResolvedValue(mockCategories),
      getProductById: vi.fn().mockResolvedValue(mockProduct),
      updateProduct,
    } as unknown as ProductService)

    renderEditor('prod-123')
    await screen.findByDisplayValue(mockProduct.name)
    const select = screen.getByRole('combobox', { name: 'Inventory pool' })
    fireEvent.keyDown(select, { key: 'ArrowDown' })
    const destination = await screen.findByRole('option', { name: nextPool.name })
    fireEvent.pointerDown(destination, { pointerType: 'mouse' })
    fireEvent.click(destination)
    expect(select).toHaveTextContent(nextPool.name)
    const save = screen.getByRole('button', { name: /save product/i })
    fireEvent.click(save)
    let confirmation = await screen.findByRole('alertdialog')
    expect(confirmation).toHaveTextContent('From Retail Pool to New Pool')
    expect(confirmation).toHaveTextContent('Waiting preorder units that will move: 3')
    expect(confirmation).toHaveTextContent('automatic ticket replacements')
    fireEvent.click(within(confirmation).getByRole('button', { name: 'Cancel' }))
    expect(updateProduct).not.toHaveBeenCalled()

    fireEvent.click(save)
    confirmation = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirmation).getByRole('button', { name: 'Confirm change' }))
    await waitFor(() => expect(updateProduct).toHaveBeenCalledTimes(1))
    expect(updateProduct).toHaveBeenCalledWith(mockProduct.id, expect.objectContaining({ inventory_id: nextPool.id }))
  })

})

