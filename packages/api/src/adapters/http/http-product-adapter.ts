import {
  adminProductResponseSchema,
  productResponseSchema,
  productThumbnailResponseSchema,
  type CategoryCreateInput,
  type CategoryDetailResponse,
  type CategoryResponse,
  type CategoryUpdateInput,
  type ImageReorderRequest,
  type ProductCreateInput,
  type ProductImageResponse,
  type ProductResponse,
  type ProductThumbnailResponse,
  type ProductUpdateInput,
} from '@workspace/domain/schemas/product'
import type {
  ProductFilterParams,
  ProductImageUploadInput,
  ProductService,
} from '../../services/product-service'
import type { NativeFetchClient } from './fetch-client'

export class HttpProductAdapter implements ProductService {
  private readonly client: NativeFetchClient
  private readonly scope: 'storefront' | 'admin'

  constructor(client: NativeFetchClient, scope: 'storefront' | 'admin' = 'storefront') {
    this.client = client
    this.scope = scope
  }

  async getProducts(params?: ProductFilterParams): Promise<ProductResponse[]> {
    const searchParams = new URLSearchParams()
    if (params?.category) {
      searchParams.set('category', params.category)
    }
    if (this.scope === 'admin') {
      if (params?.is_active !== undefined) {
        searchParams.set('is_active', String(params.is_active))
      } else if (params?.only_active === true) {
        searchParams.set('is_active', 'true')
      }
    }
    if (params?.is_featured !== undefined) {
      searchParams.set('is_featured', String(params.is_featured))
    }
    if (params?.search?.trim()) {
      searchParams.set('search', params.search.trim().slice(0, 100))
    }

    const query = searchParams.toString()
    const basePath = this.scope === 'admin' ? '/admin/products' : '/products'
    const path = query ? `${basePath}?${query}` : basePath

    const raw = await this.client.request<ProductResponse[]>(path, {
      method: 'GET',
      ...(this.scope === 'admin' ? {} : { skipAuth: true }),
    })
    if (this.scope === 'admin') return adminProductResponseSchema.array().parse(raw)
    return raw.map((item) => {
      const parsed = productResponseSchema.safeParse(item)
      if (parsed.success) return parsed.data
      return {
        ...item,
        is_active: item.is_active ?? true,
      } as ProductResponse
    })
  }

  async getPublicCategories(): Promise<CategoryResponse[]> {
    return this.client.request<CategoryResponse[]>('/categories', {
      method: 'GET',
      skipAuth: true,
    })
  }

  async getCategoryBySlug(slug: string): Promise<CategoryDetailResponse> {
    return this.client.request<CategoryDetailResponse>(`/categories/slug/${encodeURIComponent(slug)}`, {
      method: 'GET',
      skipAuth: true,
    })
  }

  async getProductBySlug(slug: string): Promise<ProductResponse> {
    const raw = await this.client.request<ProductResponse>(`/products/slug/${encodeURIComponent(slug)}`, {
      method: 'GET',
      skipAuth: true,
    })
    const parsed = productResponseSchema.safeParse(raw)
    return parsed.success ? parsed.data : ({ ...raw, is_active: raw.is_active ?? true } as ProductResponse)
  }

  async getAdminCategories(): Promise<CategoryResponse[]> {
    return this.client.request<CategoryResponse[]>('/admin/categories', {
      method: 'GET',
    })
  }

  async createCategory(data: CategoryCreateInput): Promise<CategoryResponse> {
    return this.client.request<CategoryResponse>('/admin/categories', {
      method: 'POST',
      body: data,
    })
  }

  async updateCategory(id: string, data: CategoryUpdateInput): Promise<CategoryResponse> {
    return this.client.request<CategoryResponse>(`/admin/categories/${id}`, {
      method: 'PATCH',
      body: data,
    })
  }

  async deleteCategory(id: string): Promise<{ message: string }> {
    return this.client.request<{ message: string }>(`/admin/categories/${id}`, {
      method: 'DELETE',
    })
  }

  async getProductById(id: string): Promise<ProductResponse> {
    const path = this.scope === 'admin' ? `/admin/products/${id}` : `/products/${id}`
    const raw = await this.client.request<ProductResponse>(path, {
      method: 'GET',
      ...(this.scope === 'admin' ? {} : { skipAuth: true }),
    })
    if (this.scope === 'admin') return adminProductResponseSchema.parse(raw)
    const parsed = productResponseSchema.safeParse(raw)
    return parsed.success ? parsed.data : ({ ...raw, is_active: raw.is_active ?? true } as ProductResponse)
  }

  async createProduct(data: ProductCreateInput): Promise<ProductResponse> {
    const path = this.scope === 'admin' ? '/admin/products' : '/products'
    const raw = await this.client.request<ProductResponse>(path, {
      method: 'POST',
      body: data,
    })
    if (this.scope === 'admin') return adminProductResponseSchema.parse(raw)
    const parsed = productResponseSchema.safeParse(raw)
    return parsed.success ? parsed.data : ({ ...raw, is_active: raw.is_active ?? true } as ProductResponse)
  }

  async updateProduct(id: string, data: ProductUpdateInput): Promise<ProductResponse> {
    const path = this.scope === 'admin' ? `/admin/products/${id}` : `/products/${id}`
    const raw = await this.client.request<ProductResponse>(path, {
      method: 'PATCH',
      body: data,
    })
    if (this.scope === 'admin') return adminProductResponseSchema.parse(raw)
    const parsed = productResponseSchema.safeParse(raw)
    return parsed.success ? parsed.data : ({ ...raw, is_active: raw.is_active ?? true } as ProductResponse)
  }

  async deleteProduct(id: string): Promise<{ message: string }> {
    const path = this.scope === 'admin' ? `/admin/products/${id}` : `/products/${id}`
    return this.client.request<{ message: string }>(path, {
      method: 'DELETE',
    })
  }

  async uploadProductImage(productId: string, input: ProductImageUploadInput): Promise<ProductImageResponse> {
    const formData = new FormData()
    formData.append('file', input.file)
    if (input.alt_text !== undefined && input.alt_text !== null) {
      formData.append('alt_text', input.alt_text)
    }
    if (input.is_primary !== undefined) {
      formData.append('is_primary', String(input.is_primary))
    }

    return this.client.request<ProductImageResponse>(`/products/${productId}/images`, {
      method: 'POST',
      body: formData,
    })
  }

  async deleteProductImage(productId: string, imageId: string): Promise<{ message: string }> {
    return this.client.request<{ message: string }>(`/products/${productId}/images/${imageId}`, {
      method: 'DELETE',
    })
  }

  async setPrimaryProductImage(productId: string, imageId: string): Promise<ProductImageResponse> {
    return this.client.request<ProductImageResponse>(`/products/${productId}/images/${imageId}/primary`, {
      method: 'PATCH',
    })
  }

  async reorderProductImages(productId: string, data: ImageReorderRequest): Promise<ProductImageResponse[]> {
    return this.client.request<ProductImageResponse[]>(`/products/${productId}/images/reorder`, {
      method: 'PATCH',
      body: data,
    })
  }

  async uploadProductThumbnail(productId: string, file: File | Blob): Promise<ProductThumbnailResponse> {
    const formData = new FormData()
    formData.append('file', file)
    const raw = await this.client.request<unknown>(`/products/${productId}/thumbnail`, {
      method: 'POST',
      body: formData,
    })
    return productThumbnailResponseSchema.parse(raw)
  }

  async deleteProductThumbnail(productId: string): Promise<void> {
    await this.client.request<void>(`/products/${productId}/thumbnail`, {
      method: 'DELETE',
    })
  }

  async getSampleLicenseKey(_productId: string): Promise<string> {
    return 'XXXXX-XXXXX-XXXXX'
  }
}
