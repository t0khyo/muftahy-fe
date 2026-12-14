import * as React from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { getApiBaseUrl } from '@workspace/api/factory'
import type { SupportedLanguage } from '@workspace/i18n/types'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import { track } from '../../../lib/analytics'
import { pickLocalizedEntityText, resolveProductSeo } from '../../../seo/meta'
import {
  buildBreadcrumbListJsonLd,
  buildProductJsonLd,
} from '../../../seo/structured-data'
import { useCart, useAddToCart } from '../../cart/hooks/use-cart'
import { NotFoundPage } from '../../not-found/not-found-page'
import { isNotFoundApiError, useProduct } from '../hooks/use-products'
import { resolveProductImage, getProductMainImageUrl } from '../utils/asset-resolver'
import { DetailBreadcrumb } from '../components/detail/detail-breadcrumb'
import { DetailMedia } from '../components/detail/detail-media'
import { DetailBuyBox } from '../components/detail/detail-buy-box'
import { DetailInfoSections } from '../components/detail/detail-info-sections'
import { DetailRelatedRail } from '../components/detail/detail-related-rail'
import { DetailStickyMobileBar } from '../components/detail/detail-sticky-mobile-bar'
import { DetailSkeleton } from '../components/detail/detail-skeleton'
import { DetailError } from '../components/detail/detail-error'

export function ProductDetailPage() {
  const { lang = 'ar', slug, id } = useParams<{ lang: string; slug?: string; id?: string }>()
  const currentLang: SupportedLanguage = lang === 'en' ? 'en' : 'ar'
  const productIdentifier = slug || id || ''
  const { t } = useTranslation(['detail', 'common', 'seo'])
  const siteUrl = resolveSiteUrl()
  const apiBaseUrl = getApiBaseUrl()

  const { data: product, isLoading, isError, error, refetch } = useProduct(productIdentifier)
  const lastTrackedProductRef = React.useRef<string>('')

  React.useEffect(() => {
    if (!product) return
    const key = `${currentLang}:${product.id}`
    if (lastTrackedProductRef.current === key) return
    lastTrackedProductRef.current = key

    const unitPrice = Number(product.effective_price).toFixed(2)
    track('view_item', {
      currency: 'EGP',
      value: unitPrice,
      items: [
        {
          item_id: product.id,
          item_name: product.name,
          item_category: product.category?.slug,
          price: unitPrice,
          quantity: 1,
        },
      ],
    })
  }, [product, currentLang])
  const cart = useCart()
  const { mutate: addToCart } = useAddToCart()

  const [isJustAdded, setIsJustAdded] = React.useState(false)
  const [liveAnnouncement, setLiveAnnouncement] = React.useState('')
  const feedbackTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const buyBoxContainerRef = React.useRef<HTMLDivElement | null>(null)
  const [isMobileBarVisible, setIsMobileBarVisible] = React.useState(false)

  const isInCart = React.useMemo(() => {
    if (!product) return false
    return cart.items.some((i) => i.product_id === product.id || i.id === product.id)
  }, [product, cart.items])

  const coverImageUrl = product
    ? (getProductMainImageUrl(product) || resolveProductImage(product.category?.slug, product.variant))
    : ''

  const handleAddToCart = React.useCallback(() => {
    if (!product || (product.stock_status === 'out_of_stock' && !product.preorder_enabled)) return

    const isPreorder = product.stock_status === 'preorder'

    addToCart({
      productId: product.id,
      productName: product.name,
      unitPrice: Number(product.effective_price),
      isPreorder,
      quantity: 1,
      slug: product.slug,
      coverImage: getProductMainImageUrl(product) || undefined,
      category: product.category?.slug,
      variant: product.variant,
    })

    setIsJustAdded(true)
    setLiveAnnouncement(
      t('liveAddedAnnouncement', {
        product: product.name,
        defaultValue: `${product.name} added to your cart`,
      }),
    )

    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = setTimeout(() => {
      setIsJustAdded(false)
    }, 2000)
  }, [product, addToCart, t])

  React.useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  React.useEffect(() => {
    const el = buyBoxContainerRef.current
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return
    }

    const checkVisibility = () => {
      const rect = el.getBoundingClientRect()
      setIsMobileBarVisible(rect.bottom < 0)
    }

    const observer = new IntersectionObserver(
      () => {
        checkVisibility()
      },
      { threshold: [0, 1] },
    )

    observer.observe(el)
    window.addEventListener('scroll', checkVisibility, { passive: true })
    window.addEventListener('resize', checkVisibility, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', checkVisibility)
      window.removeEventListener('resize', checkVisibility)
    }
  }, [product])

  const canonicalSlug = product?.slug || productIdentifier
  const canonicalSubPath = canonicalSlug ? `/products/${encodeURIComponent(canonicalSlug)}` : '/products'

  if (isLoading) {
    return (
      <>
        <PageMeta
          title={t('routes.productDetail.fallbackTitle', { ns: 'seo' })}
          description={t('routes.productDetail.fallbackDescription', { ns: 'seo' })}
          path={canonicalSubPath}
          lang={currentLang}
        />
        <DetailSkeleton />
      </>
    )
  }

  const isNotFound =
    isNotFoundApiError(error) || (!isError && (!product || product.is_active === false))

  if (isNotFound) {
    return (
      <>
        <PageMeta
          title={t('routes.notFound.title', { ns: 'seo' })}
          description={t('routes.notFound.description', { ns: 'seo' })}
          path={canonicalSubPath}
          lang={currentLang}
          noIndex
        />
        <NotFoundPage />
      </>
    )
  }

  if (isError) {
    return (
      <>
        <PageMeta
          title={t('routes.productDetail.fallbackTitle', { ns: 'seo' })}
          description={t('routes.productDetail.fallbackDescription', { ns: 'seo' })}
          path={canonicalSubPath}
          lang={currentLang}
          noIndex
        />
        <DetailError onRetry={() => refetch()} />
      </>
    )
  }

  if (!product) {
    return null
  }

  const productSeo = resolveProductSeo({
    product,
    lang: currentLang,
    siteUrl,
    apiBaseUrl,
  })

  const categoryName = product.category
    ? pickLocalizedEntityText(currentLang, {
        defaultText: product.category.name,
        enText: product.category.name_en,
        arText: product.category.name_ar,
      })
    : ''

  const breadcrumbSchemaItems = [
    { name: t('schema.homeBreadcrumb', { ns: 'seo' }), path: `/${currentLang}` },
    { name: t('schema.productsBreadcrumb', { ns: 'seo' }), path: `/${currentLang}/products` },
    ...(product.category?.slug && categoryName
      ? [
          {
            name: categoryName,
            path: `/${currentLang}/categories/${encodeURIComponent(product.category.slug)}`,
          },
        ]
      : []),
    { name: productSeo.localizedName, path: `/${currentLang}${canonicalSubPath}` },
  ]

  return (
    <div className="site-container py-8 sm:py-10">
      <PageMeta
        title={productSeo.title}
        description={productSeo.description}
        path={canonicalSubPath}
        lang={currentLang}
        ogType="product"
        ogImage={productSeo.ogImage}
      />
      <JsonLd data={buildBreadcrumbListJsonLd(breadcrumbSchemaItems, siteUrl)} />
      <JsonLd
        data={buildProductJsonLd({
          product,
          lang: currentLang,
          siteUrl,
          apiBaseUrl,
        })}
      />
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <DetailBreadcrumb
        category={product.category}
        productTitle={product.name}
        lang={lang}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-7 w-full">
          <DetailMedia
            coverImage={coverImageUrl}
            images={product.images}
            productTitle={product.name}
            lang={lang}
          />
        </div>

        <div
          ref={buyBoxContainerRef}
          className="lg:col-span-5 w-full lg:sticky lg:top-24"
        >
          <DetailBuyBox
            product={product}
            onAddToCart={handleAddToCart}
            isInCart={isInCart}
            isJustAdded={isJustAdded}
            lang={lang}
          />
        </div>
      </div>

      <div className="border-t border-border/40 mt-12 sm:mt-16 pt-10 sm:pt-14">
        <DetailInfoSections product={product} lang={lang} />
      </div>

      <DetailRelatedRail
        currentId={product.id}
        category={product.category}
        lang={lang}
      />

      <DetailStickyMobileBar
        product={product}
        isVisible={isMobileBarVisible}
        isInCart={isInCart}
        isJustAdded={isJustAdded}
        onAddToCart={handleAddToCart}
        lang={lang}
      />
    </div>
  )
}
