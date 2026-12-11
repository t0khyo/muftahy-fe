import type {
  CategoryCreateInput,
  CategoryDetailResponse,
  CategoryResponse,
  CategoryUpdateInput,
  ImageReorderRequest,
  ProductCreateInput,
  ProductImageResponse,
  ProductResponse,
  ProductThumbnailResponse,
  ProductUpdateInput,
} from '@workspace/domain/schemas/product'

export interface ProductFilterParams {
  category?: string
  is_active?: boolean
  /** @deprecated Public /products no longer accepts only_active; use is_active in admin scope */
  only_active?: boolean
  is_featured?: boolean
  search?: string
}

export interface ProductImageUploadInput {
  file: File | Blob
  alt_text?: string | null
  is_primary?: boolean
}

export interface ProductService<TProduct extends ProductResponse = ProductResponse> {
  getProducts(params?: ProductFilterParams): Promise<TProduct[]>
  getPublicCategories(): Promise<CategoryResponse[]>
  getCategoryBySlug(slug: string): Promise<CategoryDetailResponse>
  getProductBySlug(slug: string): Promise<ProductResponse>
  getAdminCategories(): Promise<CategoryResponse[]>
  createCategory(data: CategoryCreateInput): Promise<CategoryResponse>
  updateCategory(id: string, data: CategoryUpdateInput): Promise<CategoryResponse>
  deleteCategory(id: string): Promise<{ message: string }>
  getProductById(id: string): Promise<TProduct>
  createProduct(data: ProductCreateInput): Promise<TProduct>
  updateProduct(id: string, data: ProductUpdateInput): Promise<TProduct>
  deleteProduct(id: string): Promise<{ message: string }>
  uploadProductImage(productId: string, input: ProductImageUploadInput): Promise<ProductImageResponse>
  deleteProductImage(productId: string, imageId: string): Promise<{ message: string }>
  setPrimaryProductImage(productId: string, imageId: string): Promise<ProductImageResponse>
  reorderProductImages(productId: string, data: ImageReorderRequest): Promise<ProductImageResponse[]>
  uploadProductThumbnail(productId: string, file: File | Blob): Promise<ProductThumbnailResponse>
  deleteProductThumbnail(productId: string): Promise<void>
  getSampleLicenseKey(productId: string): Promise<string>
}
