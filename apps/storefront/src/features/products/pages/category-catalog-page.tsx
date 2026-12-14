import * as React from 'react'
import { useParams, Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import type { SupportedLanguage } from '@workspace/i18n/types'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import { track } from '../../../lib/analytics'
import { resolveCategorySeo } from '../../../seo/meta'
import {
  buildBreadcrumbListJsonLd,
  buildCollectionPageJsonLd,
} from '../../../seo/structured-data'
import { PackageOpen } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { Breadcrumbs, type BreadcrumbItem } from '../../../components/breadcrumbs'
import { NotFoundPage } from '../../not-found/not-found-page'
import { isNotFoundApiError, useCategoryBySlug } from '../hooks/use-products'
import { ProductCard } from '../components/product-card'
import { ProductCardSkeleton } from '../components/product-card-skeleton'

export function CategoryCatalogPage() {
  const { lang, slug } = useParams<{ lang: string; slug: string }>()
  const currentLang: SupportedLanguage = lang === 'ar' ? 'ar' : 'en'
  const currentSlug = slug || ''
  const { t } = useTranslation(['products', 'breadcrumb', 'common', 'seo'])
  const siteUrl = resolveSiteUrl()

  const { data: category, isLoading, isError, error, refetch } = useCategoryBySlug(currentSlug)
  const lastTrackedCategoryRef = React.useRef<string>('')

  React.useEffect(() => {
    if (isLoading || !category || category.products.length === 0) return
    const key = `${currentLang}:${category.slug}`
    if (lastTrackedCategoryRef.current === key) return
    lastTrackedCategoryRef.current = key

    track('view_item_list', {
      item_list_id: category.slug,
      item_list_name: category.name,
      items: category.products.slice(0, 12).map((item) => ({
        item_id: item.id,
        item_name: item.name,
        item_category: category.slug,
        price: Number(item.effective_price).toFixed(2),
        quantity: 1,
      })),
    })
  }, [isLoading, category, currentLang])

  const localizedCategoryName = currentSlug
    ? t(`categories.${currentSlug}`, {
        ns: 'products',
        defaultValue: category?.name || currentSlug,
      })
    : category?.name || ''

  const breadcrumbItems: BreadcrumbItem[] = React.useMemo(() => {
    return [
      { label: t('breadcrumb:home', 'Home'), href: `/${currentLang}` },
      { label: t('breadcrumb:products', 'Products'), href: `/${currentLang}/products` },
      { label: localizedCategoryName },
    ]
  }, [currentLang, localizedCategoryName, t])

  const categorySeo = category
    ? resolveCategorySeo({ category, lang: currentLang })
    : {
        title: localizedCategoryName
          ? t('routes.category.title', { ns: 'seo', category: localizedCategoryName })
          : t('routes.category.fallbackTitle', { ns: 'seo' }),
        description: localizedCategoryName
          ? t('routes.category.description', { ns: 'seo', category: localizedCategoryName })
          : t('routes.category.fallbackDescription', { ns: 'seo' }),
      }

  const categorySubPath = `/categories/${encodeURIComponent(currentSlug)}`
  const isNotFound =
    !isLoading &&
    (isNotFoundApiError(error) || (!isError && (!category || category.is_active === false)))

  if (isNotFound) {
    return (
      <>
        <PageMeta
          title={t('routes.notFound.title', { ns: 'seo' })}
          description={t('routes.notFound.description', { ns: 'seo' })}
          path={categorySubPath}
          lang={currentLang}
          noIndex
        />
        <NotFoundPage />
      </>
    )
  }

  const breadcrumbSchemaItems = [
    { name: t('schema.homeBreadcrumb', { ns: 'seo', defaultValue: t('breadcrumb:home', 'Home') }), path: `/${currentLang}` },
    { name: t('schema.productsBreadcrumb', { ns: 'seo', defaultValue: 'Products' }), path: `/${currentLang}/products` },
    { name: localizedCategoryName || currentSlug, path: `/${currentLang}${categorySubPath}` },
  ]

  return (
    <div className="site-container py-6 lg:py-8 space-y-6 lg:space-y-8">
      <PageMeta
        title={categorySeo.title}
        description={categorySeo.description}
        path={categorySubPath}
        lang={currentLang}
        noIndex={!isLoading && (isError || !category)}
      />
      {category ? (
        <>
          <JsonLd data={buildBreadcrumbListJsonLd(breadcrumbSchemaItems, siteUrl)} />
          <JsonLd
            data={buildCollectionPageJsonLd({
              siteUrl,
              lang: currentLang,
              path: categorySubPath,
              name: categorySeo.title,
              description: categorySeo.description,
              items: category.products.slice(0, 12).map((item) => ({
                name:
                  currentLang === 'ar'
                    ? item.name_ar?.trim() || item.name_en || item.name
                    : item.name_en?.trim() || item.name,
                path: `/${currentLang}/products/${encodeURIComponent(item.slug)}`,
              })),
            })}
          />
        </>
      ) : null}
      <Breadcrumbs items={breadcrumbItems} />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {localizedCategoryName || (isLoading ? '...' : currentSlug)}
        </h1>
        {category?.description && (
          <p className="text-muted-foreground text-sm max-w-2xl">
            {category.description}
          </p>
        )}
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl bg-card">
          <p className="text-destructive font-medium mb-3">
            {t('common:error', 'An error occurred loading this category.')}
          </p>
          <Button variant="outline" onClick={() => refetch()}>
            {t('common:retry', 'Try again')}
          </Button>
        </div>
      ) : !category || !category.products || category.products.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl bg-card space-y-3">
          <PackageOpen className="size-12 text-muted-foreground stroke-1" />
          <h2 className="text-lg font-semibold text-foreground">
            {t('products:noProductsFound', 'No products found')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('products:emptyCategoryDescription', 'There are no active products in this category at the moment.')}
          </p>
          <Button render={<Link to={`/${currentLang}/products`} />} variant="outline">
            {t('products:browseAll', 'Browse all products')}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {category.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

