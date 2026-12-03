import * as React from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { formatDate } from '@workspace/domain/formatters/date'
import { isSupportedLanguage, type SupportedLanguage } from '@workspace/i18n/config'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@workspace/ui/components/accordion'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { Breadcrumbs } from '../../../components/breadcrumbs'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import { buildBreadcrumbListJsonLd } from '../../../seo/structured-data'
import type { StaticPageSlug } from '../types'

export interface StaticPageTocItem {
  id: string
  label: string
}

export interface StaticPageLayoutProps {
  slug: StaticPageSlug
  eyebrow?: string
  title: string
  subtitle: string
  seoTitle: string
  seoDescription: string
  lastUpdatedIso?: string
  tocItems?: StaticPageTocItem[]
  extraJsonLd?: Array<Record<string, unknown>>
  showRelatedPolicies?: boolean
  closingStartSlot?: React.ReactNode
  children: React.ReactNode
}

const RELATED_PAGE_LINKS: Array<{
  slug: StaticPageSlug
  labelKey: 'terms' | 'privacy' | 'refundPolicy' | 'deliveryPolicy' | 'about' | 'contact'
}> = [
  { slug: 'terms', labelKey: 'terms' },
  { slug: 'privacy', labelKey: 'privacy' },
  { slug: 'refund-policy', labelKey: 'refundPolicy' },
  { slug: 'delivery-policy', labelKey: 'deliveryPolicy' },
  { slug: 'about', labelKey: 'about' },
  { slug: 'contact', labelKey: 'contact' },
]

export function StaticPageLayout({
  slug,
  title,
  subtitle,
  seoTitle,
  seoDescription,
  lastUpdatedIso,
  tocItems,
  extraJsonLd = [],
  showRelatedPolicies = true,
  closingStartSlot,
  children,
}: StaticPageLayoutProps) {
  const { lang } = useParams<{ lang: string }>()
  const currentLang: SupportedLanguage = lang && isSupportedLanguage(lang) ? lang : 'en'
  const isRtl = currentLang === 'ar'
  const { t } = useTranslation(['staticPages', 'footer', 'common'])

  const [observedId, setObservedId] = React.useState<string | null>(null)
  const activeId = tocItems?.some((item) => item.id === observedId)
    ? observedId
    : (tocItems?.[0]?.id ?? null)

  React.useEffect(() => {
    if (!tocItems || tocItems.length === 0) return
    if (typeof IntersectionObserver === 'undefined') return

    const elements = tocItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setObservedId(visible[0].target.id)
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [tocItems])

  const siteUrl = resolveSiteUrl()
  const homeLabel = t('home', { ns: 'staticPages' })

  const breadcrumbItems = [
    { label: homeLabel, href: `/${currentLang}` },
    { label: title, current: true },
  ]

  const breadcrumbJsonLd = buildBreadcrumbListJsonLd(
    [
      { name: homeLabel, path: `/${currentLang}` },
      { name: title, path: `/${currentLang}/${slug}` },
    ],
    siteUrl,
  )

  const formattedDate = lastUpdatedIso
    ? formatDate(lastUpdatedIso, {
        locale: currentLang,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  const relatedLinks = RELATED_PAGE_LINKS.filter((item) => item.slug !== slug)
  const hasToc = Boolean(tocItems && tocItems.length > 0)

  return (
    <div className="w-full bg-background text-foreground">
      <PageMeta
        title={seoTitle}
        description={seoDescription}
        path={`/${slug}`}
        lang={currentLang}
      />
      <JsonLd data={breadcrumbJsonLd} />
      {extraJsonLd.map((schema, index) => (
        <JsonLd key={index} data={schema} />
      ))}

      {/* Calm Editorial Header Band */}
      <header className="border-b border-border/50 bg-background py-10 sm:py-14">
        <div className="site-container space-y-4 text-start">
          <Breadcrumbs
            items={breadcrumbItems}
            backHref={`/${currentLang}`}
            backLabel={homeLabel}
            className="mb-4 lg:mb-5"
          />

          <h1
            className={cn(
              'taste-enter text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl',
              isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
            )}
          >
            {title}
          </h1>

          <p className="taste-enter taste-enter-1 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {subtitle}
          </p>

          {formattedDate ? (
            <p className="taste-enter taste-enter-1 flex items-center gap-2 pt-1 text-sm tabular-nums text-muted-foreground">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              <span>{t('lastUpdated', { ns: 'staticPages', date: formattedDate })}</span>
            </p>
          ) : null}
        </div>
      </header>

      {/* Main Content */}
      <div className="site-container py-10 lg:py-16">
        {hasToc && tocItems ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Mobile Collapsible TOC */}
            <div className="border-y border-border/50 lg:hidden">
              <Accordion>
                <AccordionItem value="toc" className="border-b-0">
                  <AccordionTrigger className="min-h-11 py-3 text-sm font-semibold text-foreground hover:no-underline">
                    {t('onThisPage', { ns: 'staticPages' })}
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <nav aria-label={t('onThisPage', { ns: 'staticPages' })}>
                      <ul className="m-0 flex list-none flex-col gap-1 p-0">
                        {tocItems.map((item) => (
                          <li key={item.id}>
                            <a
                              href={`#${item.id}`}
                              className="flex min-h-10 items-center rounded-md py-1 text-sm text-muted-foreground no-underline transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                              {item.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Desktop Scroll-Aware Hairline Rail TOC */}
            <aside className="hidden lg:col-span-4 lg:block">
              <nav
                aria-label={t('onThisPage', { ns: 'staticPages' })}
                className="sticky top-24 text-start"
              >
                <p className="mb-3 text-xs font-semibold text-foreground">
                  {t('onThisPage', { ns: 'staticPages' })}
                </p>
                <ul className="m-0 flex list-none flex-col border-s border-border/60 p-0">
                  {tocItems.map((item) => {
                    const isActive = activeId === item.id
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          aria-current={isActive ? 'location' : undefined}
                          className={cn(
                            '-ms-[1px] block border-s-2 py-1.5 ps-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            isActive
                              ? 'border-foreground font-medium text-foreground'
                              : 'border-transparent text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {item.label}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            </aside>

            {/* Primary Reading Column */}
            <div className="min-w-0 max-w-3xl space-y-10 text-start lg:col-span-8">
              {children}
            </div>
          </div>
        ) : (
          <div className="space-y-12 text-start">{children}</div>
        )}
      </div>

      {/* Unified Full-Width Closing Band */}
      {showRelatedPolicies || closingStartSlot ? (
        <section
          aria-labelledby="related-policies-heading"
          className="w-full border-t border-border/50 bg-secondary/25 py-12 lg:py-16"
        >
          <div className="site-container text-start">
            {closingStartSlot && showRelatedPolicies ? (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-7">{closingStartSlot}</div>
                <div className="space-y-4 border-t border-border/50 pt-8 lg:col-span-5 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-10">
                  <h2
                    id="related-policies-heading"
                    className="text-base font-semibold text-foreground"
                  >
                    {t('relatedPolicies', { ns: 'staticPages' })}
                  </h2>
                  <nav
                    aria-label={t('relatedPolicies', { ns: 'staticPages' })}
                    className="flex flex-col gap-2"
                  >
                    {relatedLinks.map((item) => (
                      <Link
                        key={item.slug}
                        to={`/${currentLang}/${item.slug}`}
                        className="inline-flex min-h-9 w-fit items-center text-sm text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {t(item.labelKey, { ns: 'footer' })}
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>
            ) : closingStartSlot ? (
              <div>{closingStartSlot}</div>
            ) : (
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="space-y-3">
                  <h2
                    id="related-policies-heading"
                    className="text-base font-semibold text-foreground"
                  >
                    {t('relatedPolicies', { ns: 'staticPages' })}
                  </h2>
                  <nav
                    aria-label={t('relatedPolicies', { ns: 'staticPages' })}
                    className="flex flex-wrap gap-x-5 gap-y-2"
                  >
                    {relatedLinks.map((item) => (
                      <Link
                        key={item.slug}
                        to={`/${currentLang}/${item.slug}`}
                        className="inline-flex min-h-8 items-center text-sm text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {t(item.labelKey, { ns: 'footer' })}
                      </Link>
                    ))}
                  </nav>
                </div>

                {slug !== 'contact' ? (
                  <Button
                    nativeButton={false}
                    variant="outline"
                    className="taste-press min-h-11 shrink-0 gap-2"
                    render={<Link to={`/${currentLang}/contact`} />}
                  >
                    <span>{t('contactSupport', { ns: 'staticPages' })}</span>
                    <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        </section>
      ) : null}
    </div>
  )
}
