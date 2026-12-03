import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, CreditCard, Headphones, ShieldCheck, Zap } from 'lucide-react'
import { isSupportedLanguage, type SupportedLanguage } from '@workspace/i18n/config'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { Breadcrumbs } from '../../../components/breadcrumbs'
import { PaymentMethodLogo } from '../../../components/payment-method-logo'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import {
  buildBreadcrumbListJsonLd,
  buildOrganizationJsonLd,
} from '../../../seo/structured-data'
import { usePublicSettings } from '../../settings/hooks/use-public-settings'
import { ABOUT_CONTENT } from '../content/about'
import type { AboutPillar, StaticPageSlug } from '../types'

const PILLAR_ICONS: Record<AboutPillar['id'], typeof ShieldCheck> = {
  genuine: ShieldCheck,
  payments: CreditCard,
  delivery: Zap,
  support: Headphones,
}

const POLICY_LINKS: Array<{
  slug: Exclude<StaticPageSlug, 'about' | 'contact'>
  labelKey: 'deliveryPolicy' | 'refundPolicy' | 'terms' | 'privacy'
}> = [
  { slug: 'delivery-policy', labelKey: 'deliveryPolicy' },
  { slug: 'refund-policy', labelKey: 'refundPolicy' },
  { slug: 'terms', labelKey: 'terms' },
  { slug: 'privacy', labelKey: 'privacy' },
]

export function AboutPage() {
  const { lang } = useParams<{ lang: string }>()
  const currentLang: SupportedLanguage = lang && isSupportedLanguage(lang) ? lang : 'en'
  const isRtl = currentLang === 'ar'
  const { t } = useTranslation(['staticPages', 'footer'])
  const { data: settings } = usePublicSettings()

  const content = ABOUT_CONTENT[currentLang]
  const siteUrl = resolveSiteUrl()
  const homeLabel = t('home', { ns: 'staticPages' })

  const breadcrumbItems = [
    { label: homeLabel, href: `/${currentLang}` },
    { label: t('about', { ns: 'footer' }), current: true },
  ]

  const breadcrumbJsonLd = buildBreadcrumbListJsonLd(
    [
      { name: homeLabel, path: `/${currentLang}` },
      { name: t('about', { ns: 'footer' }), path: `/${currentLang}/about` },
    ],
    siteUrl,
  )

  const organizationJsonLd = buildOrganizationJsonLd({
    siteUrl,
    lang: currentLang,
    settings,
  })

  return (
    <div className="w-full bg-background text-foreground">
      <PageMeta
        title={content.seo.title}
        description={content.seo.description}
        path="/about"
        lang={currentLang}
      />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={organizationJsonLd} />

      {/* Band 1: Asymmetric Split Hero + Store Facts Ledger */}
      <section
        aria-labelledby="about-hero-heading"
        className="w-full border-b border-border/50 bg-background py-10 sm:py-14 lg:py-20"
      >
        <div className="site-container text-start">
          <Breadcrumbs
            items={breadcrumbItems}
            backHref={`/${currentLang}`}
            backLabel={homeLabel}
            className="mb-6 lg:mb-8"
          />

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy & Actions */}
            <div className="space-y-6 lg:col-span-7">
              <h1
                id="about-hero-heading"
                className={cn(
                  'taste-enter text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl',
                  isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                )}
              >
                {content.title}
              </h1>

              <p className="taste-enter taste-enter-1 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {content.subtitle}
              </p>

              <div className="taste-enter taste-enter-2 flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                <Button
                  nativeButton={false}
                  size="lg"
                  className="taste-press min-h-11 gap-2 px-5"
                  render={<Link to={`/${currentLang}/products`} />}
                >
                  <span>{content.primaryCtaLabel}</span>
                  <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Button>

                <Button
                  nativeButton={false}
                  variant="outline"
                  size="lg"
                  className="taste-press min-h-11 gap-2 px-5"
                  render={<Link to={`/${currentLang}/contact`} />}
                >
                  <span>{content.secondaryCtaLabel}</span>
                  <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Store Facts Ledger */}
            <div className="taste-enter taste-enter-2 rounded-2xl border border-border/60 bg-secondary/30 p-6 sm:p-7 lg:col-span-5">
              <p className="text-sm font-semibold text-foreground">{content.factsHeading}</p>

              <dl className="m-0 mt-4 divide-y divide-border/50 border-t border-border/50">
                {content.facts.map((fact) => (
                  <div
                    key={fact.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm last:pb-0"
                  >
                    <dt className="text-muted-foreground">{fact.label}</dt>
                    <dd className="font-medium text-foreground">
                      {fact.id === 'payments' ? (
                        <span className="inline-flex items-center gap-3">
                          <PaymentMethodLogo method="vodafone_cash" size="sm" />
                          <PaymentMethodLogo method="instapay" size="sm" />
                        </span>
                      ) : (
                        fact.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Why Muftahy & Core Standards */}
      <section
        aria-labelledby="about-story-heading"
        className="w-full border-b border-border/50 bg-secondary/25 py-14 lg:py-20"
      >
        <div className="site-container text-start">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Story Column */}
            <div className="space-y-4 lg:col-span-5">
              <h2
                id="about-story-heading"
                className={cn(
                  'text-2xl font-semibold text-foreground sm:text-3xl',
                  isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                )}
              >
                {content.storyTitle}
              </h2>
              <div className="space-y-3">
                {content.storyParagraphs.map((paragraph, index) => (
                  <p key={index} className="text-base leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* 2x2 Borderless Core Standards */}
            <div className="border-t border-border/50 pt-10 lg:col-span-7 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-10">
              <div className="space-y-2">
                <h2
                  className={cn(
                    'text-2xl font-semibold text-foreground sm:text-3xl',
                    isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                  )}
                >
                  {content.pillarsTitle}
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {content.pillarsSubtitle}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
                {content.pillars.map((pillar) => {
                  const Icon = PILLAR_ICONS[pillar.id]
                  return (
                    <div key={pillar.id} className="space-y-2.5">
                      <Icon className="size-5 text-foreground" aria-hidden="true" />
                      <h3 className="text-base font-semibold text-foreground">{pillar.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {pillar.description}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: How an Order Works (Hairline-Divided 3-Column Rhythm) */}
      <section
        aria-labelledby="about-steps-heading"
        className="w-full border-b border-border/50 bg-background py-14 lg:py-20"
      >
        <div className="site-container text-start">
          <div className="max-w-xl space-y-2">
            <h2
              id="about-steps-heading"
              className={cn(
                'text-2xl font-semibold text-foreground sm:text-3xl',
                isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
              )}
            >
              {content.stepsTitle}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {content.stepsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-0">
            {content.steps.map((step, index) => (
              <div
                key={step.number}
                className={cn(
                  'space-y-2.5',
                  index === 0 && 'lg:pe-8',
                  index === 1 &&
                    'border-t border-border/50 pt-8 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8 lg:pe-8',
                  index === 2 &&
                    'border-t border-border/50 pt-8 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8',
                )}
              >
                <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  {step.number}
                </span>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-border/50 pt-6">
            <Link
              to={`/${currentLang}/delivery-policy`}
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span>{content.stepsDeliveryLinkLabel}</span>
              <ArrowRight className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link
              to={`/${currentLang}/refund-policy`}
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span>{content.stepsRefundLinkLabel}</span>
              <ArrowRight className="size-3.5 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Band 4: Closing CTA + Related Policies */}
      <section
        aria-labelledby="about-cta-heading"
        className="w-full bg-secondary/25 py-14 lg:py-16"
      >
        <div className="site-container text-start">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl space-y-2">
              <h2
                id="about-cta-heading"
                className={cn(
                  'text-2xl font-semibold text-foreground',
                  isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                )}
              >
                {content.ctaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {content.ctaSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                className="taste-press min-h-11 gap-2 px-5"
                render={<Link to={`/${currentLang}/products`} />}
              >
                <span>{content.primaryCtaLabel}</span>
                <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                className="taste-press min-h-11 gap-2 px-5"
                render={<Link to={`/${currentLang}/contact`} />}
              >
                <span>{content.secondaryCtaLabel}</span>
                <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-muted-foreground">{content.policiesHeading}</p>
            <nav aria-label={content.policiesHeading} className="flex flex-wrap gap-x-5 gap-y-2">
              {POLICY_LINKS.map((item) => (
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
        </div>
      </section>
    </div>
  )
}
