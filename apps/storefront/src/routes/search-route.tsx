import * as React from 'react'
import { useParams, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { SearchX } from 'lucide-react'
import { PageMeta } from '../components/seo/page-meta'
import { track } from '../lib/analytics'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@workspace/ui/components/empty'
import { useProducts } from '../features/products/hooks/use-products'
import { ProductCard } from '../features/products/components/product-card'
import { ProductCardSkeleton } from '../features/products/components/product-card-skeleton'

export function SearchRoute() {
  const { lang } = useParams<{ lang: string }>()
  const currentLang = lang === 'ar' ? 'ar' : 'en'
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { t } = useTranslation(['search', 'common', 'seo'])

  const { data: products = [], isLoading } = useProducts(query ? { search: query } : undefined)
  const lastTrackedSearchRef = React.useRef<string>('')

  React.useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed || lastTrackedSearchRef.current === trimmed) return
    lastTrackedSearchRef.current = trimmed
    track('search', { search_term: trimmed })
  }, [query])

  const pageTitle = query.trim()
    ? t('routes.search.queryTitle', { ns: 'seo', query: query.trim() })
    : t('routes.search.title', { ns: 'seo' })

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <PageMeta
        title={pageTitle}
        description={t('routes.search.description', { ns: 'seo' })}
        path="/search"
        lang={currentLang}
        noIndex
      />
      <div className="mb-6 space-y-1 text-start">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          {t('title', { ns: 'search', defaultValue: 'Search Products' })}
        </h1>
        {query && (
          <p className="text-sm text-muted-foreground">
            {t('resultsFor', { ns: 'search', query, defaultValue: `Results for "${query}"` })}
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <Empty className="min-h-[240px] rounded-2xl border border-dashed border-border p-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX className="size-6 text-muted-foreground" />
            </EmptyMedia>
            <EmptyTitle>
              {t('noResults', { ns: 'search', query, defaultValue: 'No products found' })}
            </EmptyTitle>
            {query && (
              <EmptyDescription>
                {t('tryDifferentKeywords', {
                  ns: 'search',
                  defaultValue: 'Try searching with different keywords.',
                })}
              </EmptyDescription>
            )}
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
