import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { toBackendLocale } from '@workspace/i18n/config'
import { getProductService } from '@workspace/api/factory'
import {
  isUuid,
  SLUG_REGEX,
  type CategoryDetailResponse,
  type CategoryResponse,
  type ProductResponse,
} from '@workspace/domain/schemas/product'

export function isNotFoundApiError(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    (error.status === 404 || error.errorCode === 'ENTITY_NOT_FOUND')
  )
}

export interface ProductCatalogFilters {
  category?: string
  variant?: 'retail' | 'oem'
  is_featured?: boolean
  search?: string
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest'
}

export interface UseProductsOptions {
  enabled?: boolean
}

export function useProducts(
  filters?: ProductCatalogFilters,
  options?: UseProductsOptions,
) {
  const { i18n } = useTranslation()
  const locale = toBackendLocale(i18n.language)
  const productService = getProductService()
  const normalizedSearch = filters?.search?.trim()
    ? filters.search.trim().slice(0, 100)
    : undefined

  return useQuery<ProductResponse[]>({
    queryKey: ['products', locale, filters?.category, filters?.is_featured, normalizedSearch],
    queryFn: () =>
      productService.getProducts({
        category: filters?.category,
        is_featured: filters?.is_featured,
        ...(normalizedSearch ? { search: normalizedSearch } : {}),
      }),
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60 * 1000,
    select: (products) => {
      let filtered = [...products]

      if (filters?.variant) {
        filtered = filtered.filter((p) => p.variant === filters.variant)
      }

      if (filters?.sort) {
        if (filters.sort === 'price-asc') {
          filtered.sort((a, b) => Number(a.effective_price) - Number(b.effective_price))
        } else if (filters.sort === 'price-desc') {
          filtered.sort((a, b) => Number(b.effective_price) - Number(a.effective_price))
        } else if (filters.sort === 'newest') {
          filtered.reverse()
        }
      }

      return filtered
    },
  })
}

export function useProduct(slugOrId: string) {
  const { i18n } = useTranslation()
  const locale = toBackendLocale(i18n.language)
  const productService = getProductService()
  const isValidIdentifier = Boolean(slugOrId) && (SLUG_REGEX.test(slugOrId) || isUuid(slugOrId))

  return useQuery<ProductResponse | null>({
    queryKey: ['product', locale, slugOrId],
    queryFn: async () => {
      if (!isValidIdentifier) return null
      try {
        const product = isUuid(slugOrId)
          ? await productService.getProductById(slugOrId)
          : await productService.getProductBySlug(slugOrId)
        if (!product || product.is_active === false) {
          return null
        }
        return product
      } catch (error) {
        if (isNotFoundApiError(error)) {
          return null
        }
        throw error
      }
    },
    enabled: isValidIdentifier,
    staleTime: 5 * 60 * 1000,
  })
}

export function usePublicCategories() {
  const { i18n } = useTranslation()
  const locale = toBackendLocale(i18n.language)
  const productService = getProductService()

  return useQuery<CategoryResponse[]>({
    queryKey: ['categories', 'public', locale],
    queryFn: () => productService.getPublicCategories(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useCategoryBySlug(slug: string) {
  const { i18n } = useTranslation()
  const locale = toBackendLocale(i18n.language)
  const productService = getProductService()
  const isValidSlug = Boolean(slug) && SLUG_REGEX.test(slug)

  return useQuery<CategoryDetailResponse | null>({
    queryKey: ['categories', 'slug', locale, slug],
    queryFn: async () => {
      if (!isValidSlug) return null
      try {
        const category = await productService.getCategoryBySlug(slug)
        if (!category || category.is_active === false) {
          return null
        }
        return category
      } catch (error) {
        if (isNotFoundApiError(error)) {
          return null
        }
        throw error
      }
    },
    enabled: isValidSlug,
    staleTime: 5 * 60 * 1000,
  })
}

export function useRelatedProducts(categorySlug?: string, currentId?: string) {
  const { i18n } = useTranslation()
  const locale = toBackendLocale(i18n.language)
  const productService = getProductService()

  return useQuery<ProductResponse[]>({
    queryKey: ['products', 'related', locale, categorySlug, currentId],
    queryFn: async () => {
      const products = await productService.getProducts({ category: categorySlug })
      return products.filter((p) => p.id !== currentId && p.slug !== currentId).slice(0, 4)
    },
    enabled: Boolean(categorySlug),
    staleTime: 5 * 60 * 1000,
  })
}
