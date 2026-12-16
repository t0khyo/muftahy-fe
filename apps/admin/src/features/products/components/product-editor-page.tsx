import * as React from 'react'
import { useParams, useNavigate, Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  ArrowLeft,
  ArrowRight,
  Save,
  ExternalLink,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog'
import { formatNumber } from '@workspace/domain/formatters/number'
import { InventoryPoolDialog } from '../../inventory/components/inventory-pool-dialog'
import { inventoryKeys, useInventories } from '../../inventory/hooks/use-inventory'
import { inventoryPath } from '../../inventory/lib/inventory-path'
import { dashboardKeys } from '../../dashboard/hooks/use-admin-dashboard'
import { adminOrderKeys } from '../../orders/hooks/use-admin-orders'
import { Input } from '@workspace/ui/components/input'
import { Switch } from '@workspace/ui/components/switch'
import { Badge } from '@workspace/ui/components/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@workspace/ui/components/card'
import { Field, FieldLabel } from '@workspace/ui/components/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from '@workspace/ui/components/sonner'
import { formatMoney } from '@workspace/domain/formatters/money'
import { isRichTextEmpty, sanitizeRichTextHtml } from '@workspace/domain/rich-text/rich-text'
import { productEditorInventorySchema, slugify, validateSkuForCategory } from '@workspace/domain/schemas/product'
import type { AdminProductResponse, CategoryResponse, ProductResponse, ProductUpdateInput, ProductVariant } from '@workspace/domain/schemas/product'
import { getProductService } from '@workspace/api/factory'
import { AdminQueryError } from '../../../components/feedback/admin-query-error'
import { FormErrorAlert } from '../../../components/feedback/form-error-alert'
import { getStorefrontUrl } from '../../../lib/storefront-url'
import {
  adminProductKeys,
  useAdminProductDetail,
  useCreateProduct,
  useUpdateProduct,
} from '../hooks/use-admin-products'
import { useAdminCategories } from '../../categories/hooks/use-admin-categories'
import { MinimalTiptapEditor } from '../../../components/minimal-tiptap/minimal-tiptap'
import { ProductMediaSection, type StagedImage, type StagedThumbnail } from './product-media-section'

const EMPTY_PRODUCT_IMAGES: ProductResponse['images'] = []

export interface ProductEditorPageProps {
  productId?: string
}

export function ProductEditorPage({ productId }: ProductEditorPageProps) {
  const isEditing = Boolean(productId && productId !== 'new')
  const {
    data: product,
    isLoading: isLoadingProduct,
    isError: isProductError,
    isPlaceholderData: isProductPlaceholder,
    error: productError,
    isFetching: isProductFetching,
    refetch: refetchProduct,
  } = useAdminProductDetail(productId || '')
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isCategoriesError,
    error: categoriesError,
    isFetching: isCategoriesFetching,
    refetch: refetchCategories,
  } = useAdminCategories()

  if (isEditing && isLoadingProduct) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  if (isEditing && isProductError && (!product || isProductPlaceholder)) {
    return (
      <AdminQueryError
        error={productError}
        onRetry={() => refetchProduct()}
        isRetrying={isProductFetching}
        variant="page"
      />
    )
  }

  if (isCategoriesError && categories.length === 0) {
    return (
      <AdminQueryError
        error={categoriesError}
        onRetry={() => refetchCategories()}
        isRetrying={isCategoriesFetching}
        variant="page"
      />
    )
  }

  return (
    <ProductEditorForm
      key={product?.id ?? 'new'}
      productId={productId}
      product={product}
      categories={categories}
      isLoadingCategories={isLoadingCategories}
    />
  )
}

interface ProductEditorFormProps {
  productId?: string
  product?: AdminProductResponse | null
  categories: CategoryResponse[]
  isLoadingCategories: boolean
}

function ProductEditorForm({
  productId,
  product,
  categories,
  isLoadingCategories,
}: ProductEditorFormProps) {
  const { lang = 'en' } = useParams<{ lang: string }>()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation(['admin'])
  const isRtl = i18n.language === 'ar'

  const queryClient = useQueryClient()
  const isEditing = Boolean(productId && productId !== 'new')

  const createMutation = useCreateProduct({ errorMode: 'inline' })
  const updateMutation = useUpdateProduct({ errorMode: 'inline' })
  const [clientError, setClientError] = React.useState<string | null>(null)

  const inventoryQuery = useInventories()
  const [inventoryId, setInventoryId] = React.useState(product?.inventory_id ?? null)
  const [inventoryError, setInventoryError] = React.useState(false)
  const [createPoolOpen, setCreatePoolOpen] = React.useState(false)
  const [newPool, setNewPool] = React.useState<{ id: string; name: string } | null>(null)
  const [pendingReassignment, setPendingReassignment] = React.useState<{
    data: ProductUpdateInput
    previousName: string
    destinationName: string
    waiting: number
  } | null>(null)
  const patchInFlight = React.useRef(false)
  const cancelReassignment = React.useRef<HTMLButtonElement>(null)
  const pools = inventoryQuery.data ?? []
  const unassignedLabel = t('admin:productEditor.unassignedPool')
  const inventoryItems = [
    { value: 'unassigned', label: unassignedLabel },
    ...pools.map((pool) => ({ value: pool.id, label: pool.name })),
  ]
  if (newPool && !pools.some((pool) => pool.id === newPool.id)) {
    inventoryItems.push({ value: newPool.id, label: newPool.name })
  }

  // Form State initialized directly from loaded product and categories
  const [name, setName] = React.useState(product?.name_en ?? product?.name ?? '')
  const [nameAr, setNameAr] = React.useState(product?.name_ar ?? '')
  const [slug, setSlug] = React.useState(product?.slug || '')
  const [description, setDescription] = React.useState(
    product?.description_en ?? product?.description ?? '',
  )
  const [descriptionAr, setDescriptionAr] = React.useState(product?.description_ar ?? '')
  const [basePrice, setBasePrice] = React.useState(product?.base_price ? String(product.base_price) : '')
  const [salePrice, setSalePrice] = React.useState(product?.sale_price ? String(product.sale_price) : '')
  const [categoryId, setCategoryId] = React.useState(product?.category?.id || '')
  const [variant, setVariant] = React.useState<ProductVariant | 'none'>(product?.variant || 'none')
  const [sku, setSku] = React.useState(product?.sku || '')
  const [isActive, setIsActive] = React.useState(product?.is_active ?? false)
  const [isFeatured, setIsFeatured] = React.useState(product ? (product.is_featured ?? false) : false)
  const [preorderEnabled, setPreorderEnabled] = React.useState(product?.preorder_enabled ?? false)

  // Staged Media for creation
  const [stagedImages, setStagedImages] = React.useState<StagedImage[]>([])
  const [stagedThumbnail, setStagedThumbnail] = React.useState<StagedThumbnail | null>(null)
  const [isUploadingStaged, setIsUploadingStaged] = React.useState(false)

  // Effective category resolution: use explicitly selected category or fall back to first category
  const effectiveCategoryId = categoryId || (categories.length > 0 ? categories[0].id : '')

  const selectedCategory = React.useMemo(() => {
    return categories.find((c) => c.id === effectiveCategoryId) || null
  }, [categories, effectiveCategoryId])

  const previewSlug = slug.trim() || slugify(name)

  const categoryItems = React.useMemo(() => {
    return categories.map((cat) => ({
      value: cat.id,
      label: `${cat.name} (${cat.code})`,
    }))
  }, [categories])

  const variantItems = React.useMemo(
    () => [
      { value: 'none', label: t('admin:productEditor.variantNone', 'None (Standard)') },
      { value: 'retail', label: t('admin:productEditor.variantRetail', 'Retail') },
      { value: 'oem', label: t('admin:productEditor.variantOem', 'OEM') },
    ],
    [t],
  )

  // Validate SKU against selected category code (derived synchronously)
  const skuError = React.useMemo(() => {
    if (!sku.trim()) return null
    if (!selectedCategory) return null
    const isValid = validateSkuForCategory(sku.trim(), selectedCategory.code)
    if (!isValid) {
      return t('admin:productEditor.skuMismatch', {
        code: selectedCategory.code,
        defaultValue: `SKU must begin with ${selectedCategory.code}- and match format ${selectedCategory.code}-XXXX-XXXX-XXXX`,
      })
    }
    return null
  }, [sku, selectedCategory, t])

  // Validate Sale Price < Base Price (derived synchronously)
  const priceError = React.useMemo(() => {
    if (salePrice && basePrice) {
      const numBaseVal = parseFloat(basePrice)
      const numSaleVal = parseFloat(salePrice)
      if (!isNaN(numBaseVal) && !isNaN(numSaleVal) && numSaleVal >= numBaseVal) {
        return t(
          'admin:feedback.validation.salePriceLessThanBase',
          'Sale price must be less than base price',
        )
      }
    }
    return null
  }, [basePrice, salePrice, t])

  // Price calculations
  const numBase = parseFloat(basePrice) || 0
  const numSale = parseFloat(salePrice) || 0
  const effectivePrice = numSale > 0 && numSale < numBase ? numSale : numBase
  const discountPercent =
    numSale > 0 && numSale < numBase
      ? Math.round(((numBase - numSale) / numBase) * 100)
      : 0

  const isSubmitting = createMutation.isPending || updateMutation.isPending || isUploadingStaged

  function selectInventory(id: string | null) {
    setInventoryId(id)
    setInventoryError(false)
  }

  function setInventoryFlag(value: boolean, setFlag: (enabled: boolean) => void) {
    if (value && !inventoryId) {
      setInventoryError(true)
      return
    }
    setFlag(value)
    setInventoryError(false)
  }

  async function refreshInventory() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
      queryClient.invalidateQueries({ queryKey: adminProductKeys.all }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.overview() }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.preorders() }),
      queryClient.invalidateQueries({ queryKey: adminOrderKeys.all }),
    ])
  }

  async function saveProductUpdate(id: string, data: ProductUpdateInput) {
    if (patchInFlight.current) return
    patchInFlight.current = true
    try {
      await updateMutation.mutateAsync({ id, data })
      if (data.inventory_id !== undefined) await refreshInventory()
    } catch {
      // Mutation errors are displayed on the editor.
    } finally {
      patchInFlight.current = false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting || pendingReassignment || patchInFlight.current) return
    setClientError(null)
    createMutation.reset()
    updateMutation.reset()

    const trimmedName = name.trim()
    if (!trimmedName) {
      setClientError(t('admin:feedback.validation.titleRequired', 'Product title is required'))
      return
    }
    if (trimmedName.length < 2) {
      setClientError(
        t('admin:feedback.validation.titleMinLength', 'Product title must be at least 2 characters'),
      )
      return
    }
    const trimmedNameAr = nameAr.trim()
    if (trimmedNameAr.length > 0 && trimmedNameAr.length < 2) {
      setClientError(
        t(
          'admin:feedback.validation.titleArMinLength',
          'Arabic product title must be at least 2 characters',
        ),
      )
      return
    }
    if (!basePrice || numBase <= 0) {
      setClientError(
        t('admin:feedback.validation.basePriceRequired', 'Valid base price is required'),
      )
      return
    }
    if (priceError) {
      setClientError(priceError)
      return
    }
    if (!effectiveCategoryId) {
      setClientError(t('admin:feedback.validation.categoryRequired', 'Category is required'))
      return
    }
    if (!sku.trim()) {
      setClientError(t('admin:feedback.validation.skuRequired', 'SKU is required'))
      return
    }
    if (selectedCategory && !validateSkuForCategory(sku.trim(), selectedCategory.code)) {
      setClientError(
        skuError ||
          t(
            'admin:feedback.validation.skuInvalid',
            'Invalid SKU format for selected category',
          ),
      )
      return
    }

    const assignment = productEditorInventorySchema.safeParse({
      inventory_id: inventoryId, is_active: isActive, preorder_enabled: preorderEnabled,
    })
    if (!assignment.success) {
      setInventoryError(true)
      return
    }

    const data = {
      name: trimmedName,
      name_ar: trimmedNameAr || null,
      slug: slug.trim() || undefined,
      description: isRichTextEmpty(description) ? null : sanitizeRichTextHtml(description),
      description_ar: isRichTextEmpty(descriptionAr) ? null : sanitizeRichTextHtml(descriptionAr),
      base_price: basePrice.trim(),
      sale_price: salePrice.trim() || null,
      category_id: effectiveCategoryId,
      variant: variant !== 'none' ? variant : undefined,
      sku: sku.trim(),
      is_active: isActive,
      is_featured: isFeatured,
      preorder_enabled: preorderEnabled,
    }
    if (isEditing && product) {
      if (inventoryId !== (product.inventory_id ?? null)) {
        const destination = inventoryItems.find((item) => item.value === inventoryId)
        if (inventoryId && !destination) {
          setClientError(t('admin:inventoryModule.pickPool'))
          return
        }
        setPendingReassignment({
          data: { ...data, inventory_id: inventoryId },
          previousName: product.inventory_name ?? product.inventory_id ?? unassignedLabel,
          destinationName: destination?.label ?? unassignedLabel,
          waiting: product.waiting_preorders_count ?? 0,
        })
        return
      }
      await saveProductUpdate(product.id, data)
      return
    }

    try {
      const newProduct = await createMutation.mutateAsync({ ...data, inventory_id: inventoryId })
      if (inventoryId) await refreshInventory()

        // Upload staged images and thumbnail to the new product if any
        if (stagedImages.length > 0 || stagedThumbnail) {
          setIsUploadingStaged(true)
          const service = getProductService('admin')
          let hasPartialFailure = false

          if (stagedThumbnail) {
            try {
              await service.uploadProductThumbnail(newProduct.id, stagedThumbnail.file)
            } catch {
              hasPartialFailure = true
            }
          }

          for (const staged of stagedImages) {
            try {
              await service.uploadProductImage(newProduct.id, {
                file: staged.file,
                is_primary: staged.is_primary,
              })
            } catch {
              hasPartialFailure = true
            }
          }
          setIsUploadingStaged(false)
          await queryClient.invalidateQueries({ queryKey: adminProductKeys.all })

          if (hasPartialFailure) {
            toast.warning(
              t(
                'admin:productEditor.partialUploadError',
                'Product created, but some images failed to upload. Click retry on failed images.',
              ),
            )
          }
        }

        navigate(`/${lang}/products/${newProduct.id}`)
    } catch {
      // Inline or toast error handled by MutationCache + FormErrorAlert
    }
  }

  return (
    <>
    <form onSubmit={handleSubmit} className="space-y-6 text-start max-w-7xl mx-auto pb-12">
      {/* Header with back navigation and action buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-border/40">
        <div className="space-y-1">
          <Link
            to={`/${lang}/products`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mb-1"
          >
            {isRtl ? <ArrowRight className="size-3.5" /> : <ArrowLeft className="size-3.5" />}
            <span>{t('admin:nav.products', 'Products')}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {isEditing
              ? t('admin:productEditor.editTitle', 'Edit Product')
              : t('admin:productEditor.createTitle', 'Add Product')}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {isEditing
              ? t('admin:productEditor.editSubtitle', 'Update product details, pricing, organization, and media assets.')
              : t('admin:productEditor.createSubtitle', 'Create a new digital product listing with SKU, pricing, and media.')}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          {isEditing && product && (
            <Button
              type="button"
              variant="outline"
              onClick={() => window.open(getStorefrontUrl(`/${lang}/products/${product.slug || product.id}`), '_blank')}
              className="gap-1.5 cursor-pointer"
              title={t('admin:products.viewStorefront', 'View in Store')}
            >
              <ExternalLink className="size-3.5" />
              <span>{t('admin:products.viewStorefront', 'View in Store')}</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/${lang}/products`)}
            disabled={isSubmitting}
          >
            {t('admin:productEditor.cancel', { defaultValue: 'Cancel' })}
          </Button>

          <Button type="submit" disabled={isSubmitting} className="gap-2 cursor-pointer shadow-sm">
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>
              {isSubmitting
                ? t('admin:productEditor.saving', 'Saving...')
                : t('admin:productEditor.save', 'Save Product')}
            </span>
          </Button>
        </div>
      </div>

      <FormErrorAlert
        clientError={clientError}
        error={updateMutation.error ?? createMutation.error}
      />

      {/* 2-Column Responsive Layout (Shopify style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: General Details, Media, Pricing (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. General Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t('admin:productEditor.generalDetails', 'General Details')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Bilingual Product Titles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="product-name">
                    {t('admin:productEditor.nameEn', 'Product Title (English)')} *
                  </FieldLabel>
                  <Input
                    id="product-name"
                    dir="ltr"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('admin:productEditor.namePlaceholder', 'e.g. Windows 11 Professional')}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="product-name-ar">
                    {t('admin:productEditor.nameAr', 'Arabic Title')}
                  </FieldLabel>
                  <Input
                    id="product-name-ar"
                    dir="rtl"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder={t('admin:productEditor.nameArPlaceholder', 'مثال: ويندوز 11 بروفيشنال')}
                  />
                </Field>
              </div>

              {/* URL Slug */}
              <Field>
                <FieldLabel htmlFor="product-slug">
                  {t('admin:productEditor.slug', 'URL Slug')}
                </FieldLabel>
                <Input
                  id="product-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder={previewSlug || t('admin:productEditor.slugPlaceholder', 'Auto-generated from title')}
                  dir="ltr"
                  className="font-mono text-sm"
                />
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                  <span>
                    {t('admin:productEditor.slugPreview', 'Preview:')}{' '}
                    <span dir="ltr" className="font-mono text-foreground/80">/products/{previewSlug}</span>
                  </span>
                  {isEditing && product && (
                    <a
                      href={getStorefrontUrl(`/${lang}/products/${previewSlug || product.id}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-primary hover:underline gap-0.5 ms-1"
                      title={t('admin:products.viewStorefront', 'View in Store')}
                    >
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              </Field>

              {/* Bilingual Descriptions */}
              <Field>
                <FieldLabel
                  id="product-description-label"
                  htmlFor="product-description"
                  onClick={() => document.getElementById('product-description')?.focus()}
                >
                  {t('admin:productEditor.descriptionEn', 'Description (English)')}
                </FieldLabel>
                <MinimalTiptapEditor
                  id="product-description"
                  ariaLabelledBy="product-description-label"
                  dir="ltr"
                  lang="en"
                  value={description}
                  onChange={setDescription}
                  placeholder={t(
                    'admin:productEditor.descriptionPlaceholder',
                    'Detailed product license and usage terms...',
                  )}
                />
              </Field>

              <Field>
                <FieldLabel
                  id="product-description-ar-label"
                  htmlFor="product-description-ar"
                  onClick={() => document.getElementById('product-description-ar')?.focus()}
                >
                  {t('admin:productEditor.descriptionAr', 'Arabic Description')}
                </FieldLabel>
                <MinimalTiptapEditor
                  id="product-description-ar"
                  ariaLabelledBy="product-description-ar-label"
                  dir="rtl"
                  lang="ar"
                  value={descriptionAr}
                  onChange={setDescriptionAr}
                  placeholder={t(
                    'admin:productEditor.descriptionArPlaceholder',
                    'تفاصيل رخصة المنتج وشروط الاستخدام بالعربية...',
                  )}
                />
              </Field>
            </CardContent>
          </Card>

          {/* 2. Media Section */}
          <Card>
            <CardContent className="pt-6">
              <ProductMediaSection
                productId={isEditing ? product?.id : undefined}
                thumbnailUrl={isEditing ? (product?.thumbnail_url ?? null) : null}
                liveImages={product?.images ?? EMPTY_PRODUCT_IMAGES}
                stagedImages={stagedImages}
                onStagedImagesChange={setStagedImages}
                stagedThumbnail={stagedThumbnail}
                onStagedThumbnailChange={setStagedThumbnail}
              />
            </CardContent>
          </Card>

          {/* 3. Pricing Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t('admin:productEditor.pricing', 'Pricing')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="base-price">
                    {t('admin:productEditor.basePrice', 'Base Price (EGP)')} *
                  </FieldLabel>
                  <Input
                    id="base-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="sale-price">
                    {t('admin:productEditor.salePrice', 'Sale Price (EGP)')}
                  </FieldLabel>
                  <Input
                    id="sale-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder={t('admin:productEditor.salePricePlaceholder', 'Optional sale price')}
                  />
                  {priceError && (
                    <p className="text-xs text-destructive mt-1">{priceError}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {t(
                      'admin:productEditor.salePriceHint',
                      'Optional promotional price. Must be less than base price.',
                    )}
                  </p>
                </Field>
              </div>

              {/* Price Preview Card */}
              {numBase > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-border/40 bg-secondary/20 p-4">
                  <div className="space-y-0.5">
                    <span className="text-xs text-muted-foreground block">
                      {t('admin:productEditor.effectivePrice', {
                        price: '',
                        defaultValue: 'Effective Customer Price',
                      })}
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-foreground">
                        {formatMoney(effectivePrice, { currency: 'EGP', locale: lang })}
                      </span>
                      {numSale > 0 && numSale < numBase && (
                        <span className="text-sm line-through text-muted-foreground">
                          {formatMoney(numBase, { currency: 'EGP', locale: lang })}
                        </span>
                      )}
                    </div>
                  </div>

                  {discountPercent > 0 && (
                    <Badge variant="destructive" className="font-semibold text-xs">
                      {t('admin:productEditor.discount', {
                        percent: discountPercent,
                        defaultValue: `${discountPercent}% OFF`,
                      })}
                    </Badge>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Status & Organization (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* 4. Status & Availability */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t('admin:productEditor.status', 'Status & Availability')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Field>
                <FieldLabel htmlFor="product-inventory">{t('admin:inventoryModule.pool')}</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  <Select
                    items={inventoryItems}
                    value={inventoryId ?? 'unassigned'}
                    onValueChange={(value) => selectInventory(value === 'unassigned' ? null : value)}
                  >
                    <SelectTrigger id="product-inventory" aria-invalid={inventoryError} className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {inventoryItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="outline" onClick={() => setCreatePoolOpen(true)}>
                    {t('admin:inventoryModule.createPool')}
                  </Button>
                </div>
                {inventoryQuery.isError && <p role="alert" className="text-xs text-destructive">{t('admin:inventoryModule.poolLoadError')}</p>}
                {inventoryError && <p role="alert" className="text-xs text-destructive">{t('admin:errors.INVENTORY_REQUIRED')}</p>}
              </Field>
              {/* Active Toggle */}
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <label htmlFor="is-active" className="text-sm font-medium text-foreground cursor-pointer">
                    {t('admin:productEditor.isActive', 'Active in Store')}
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {t('admin:productEditor.isActiveHint', 'Visible to customers in the catalog when active.')}
                  </p>
                </div>
                <Switch
                  id="is-active"
                  checked={isActive}
                  onCheckedChange={(value) => setInventoryFlag(value, setIsActive)}
                />
              </div>

              <div className="border-t border-border/30 pt-4">
                {/* Featured Toggle */}
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <label htmlFor="is-featured" className="text-sm font-medium text-foreground cursor-pointer">
                      {t('admin:productEditor.isFeatured', 'Featured on Homepage')}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {t('admin:productEditor.isFeaturedHint', 'Highlight in homepage featured and best-seller showcases.')}
                    </p>
                  </div>
                  <Switch
                    id="is-featured"
                    checked={isFeatured}
                    onCheckedChange={setIsFeatured}
                  />
                </div>
              </div>

              <div className="border-t border-border/30 pt-4">
                {/* Pre-order Toggle */}
                <div className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <label htmlFor="preorder-enabled" className="text-sm font-medium text-foreground cursor-pointer">
                      {t('admin:productEditor.preorderEnabled', 'Enable Pre-order')}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {t('admin:productEditor.preorderHint', 'Allow customers to order even when stock is zero.')}
                    </p>
                  </div>
                  <Switch
                    id="preorder-enabled"
                    checked={preorderEnabled}
                    onCheckedChange={(value) => setInventoryFlag(value, setPreorderEnabled)}
                  />
                </div>
              </div>

              {/* Stock Info & Link to Inventory */}
              {isEditing && product && (
                <div className="border-t border-border/30 pt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {t('admin:productEditor.stockQuantity', {
                        count: product.available_count,
                        defaultValue: `Stock Available: ${product.available_count}`,
                      })}
                    </span>
                    <Badge variant={product.available_count > 0 ? 'default' : 'destructive'} className="font-mono text-xs">
                      {product.available_count}
                    </Badge>
                  </div>

                  <Link
                    to={inventoryPath(lang, product.inventory_id)}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                  >
                    <span>{t('admin:productEditor.linkToInventory', 'Manage Keys in Inventory')}</span>
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 5. Organization & SKU */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {t('admin:productEditor.organization', 'Organization & SKU')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Category Dropdown */}
              <Field>
                <FieldLabel htmlFor="category-select">
                  {t('admin:productEditor.category', 'Category')} *
                </FieldLabel>
                {isLoadingCategories ? (
                  <div className="h-10 bg-secondary/50 rounded-lg animate-pulse" />
                ) : (
                  <Select
                    items={categoryItems}
                    value={effectiveCategoryId}
                    onValueChange={(val) => setCategoryId(val ?? '')}
                  >
                    <SelectTrigger id="category-select" className="w-full">
                      <SelectValue placeholder={t('admin:productEditor.selectCategory', 'Select a category')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categoryItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              </Field>

              {/* Variant Dropdown */}
              <Field>
                <FieldLabel htmlFor="variant-select">
                  {t('admin:productEditor.variant', 'Edition Variant')}
                </FieldLabel>
                <Select
                  items={variantItems}
                  value={variant}
                  onValueChange={(val) => setVariant(val as ProductVariant | 'none')}
                >
                  <SelectTrigger id="variant-select" className="w-full">
                    <SelectValue placeholder={t('admin:productEditor.selectVariant', 'Select variant')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {variantItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              {/* SKU Field */}
              <Field>
                <FieldLabel htmlFor="product-sku">
                  {t('admin:productEditor.sku', 'SKU')}
                </FieldLabel>
                <Input
                  id="product-sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder={
                    selectedCategory
                      ? `${selectedCategory.code}-XXXX-XXXX-XXXX`
                      : t('admin:productEditor.skuPlaceholder', 'e.g. OS-WIN11-PRO-RET')
                  }
                  dir="ltr"
                  className="font-mono uppercase text-sm"
                />
                {skuError ? (
                  <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                    <AlertCircle className="size-3 shrink-0" />
                    <span>{skuError}</span>
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground mt-1">
                    {t(
                      'admin:productEditor.skuHint',
                      '4-segment uppercase format. Must start with the category code.',
                    )}
                  </p>
                )}
              </Field>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
    <InventoryPoolDialog
      action={createPoolOpen ? { type: 'create' } : null}
      onClose={() => setCreatePoolOpen(false)}
      onCreated={(created) => {
        setNewPool(created)
        selectInventory(created.id)
      }}
    />
    <Dialog
      open={pendingReassignment !== null}
      onOpenChange={(open) => { if (!open) setPendingReassignment(null) }}
      disablePointerDismissal
    >
      {pendingReassignment && (
        <DialogContent role="alertdialog" initialFocus={cancelReassignment} showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>{t('admin:productEditor.reassignPoolTitle')}</DialogTitle>
            <DialogDescription>
              {t('admin:productEditor.reassignPoolNames', {
                previous: pendingReassignment.previousName,
                destination: pendingReassignment.destinationName,
              })}
            </DialogDescription>
          </DialogHeader>
          <p>{t('admin:productEditor.reassignPoolImpact')}</p>
          <p>{t('admin:productEditor.reassignPoolWaiting', {
            units: formatNumber(pendingReassignment.waiting, { locale: lang }),
          })}</p>
          <DialogFooter>
            <Button ref={cancelReassignment} type="button" variant="outline" onClick={() => setPendingReassignment(null)}>
              {t('admin:common.cancel')}
            </Button>
            <Button type="button" onClick={() => {
              if (!product) return
              setPendingReassignment(null)
              void saveProductUpdate(product.id, pendingReassignment.data)
            }}>
              {t('admin:productEditor.confirmReassignPool')}
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
    </>
  )
}
