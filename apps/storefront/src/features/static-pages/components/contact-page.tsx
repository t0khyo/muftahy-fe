import * as React from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, CheckCircle2, Clock, Copy, LifeBuoy, Mail } from 'lucide-react'
import {
  FaDiscord,
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { toast } from '@workspace/ui/components/sonner'
import { buildWhatsAppUrl } from '@workspace/domain/schemas/settings'
import { isSupportedLanguage, type SupportedLanguage } from '@workspace/i18n/config'
import { Button } from '@workspace/ui/components/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@workspace/ui/components/tabs'
import { cn } from '@workspace/ui/lib/utils'
import { Breadcrumbs } from '../../../components/breadcrumbs'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import {
  buildBreadcrumbListJsonLd,
  buildContactPageJsonLd,
} from '../../../seo/structured-data'
import { useAuth } from '../../auth/hooks/use-auth'
import { usePublicSettings } from '../../settings/hooks/use-public-settings'
import { CONTACT_CONTENT } from '../content/contact'
import type { StaticPageSlug } from '../types'

const POLICY_LINKS: Array<{
  slug: Exclude<StaticPageSlug, 'contact'>
  labelKey: 'terms' | 'privacy' | 'refundPolicy' | 'deliveryPolicy' | 'about'
}> = [
  { slug: 'delivery-policy', labelKey: 'deliveryPolicy' },
  { slug: 'refund-policy', labelKey: 'refundPolicy' },
  { slug: 'terms', labelKey: 'terms' },
  { slug: 'privacy', labelKey: 'privacy' },
  { slug: 'about', labelKey: 'about' },
]

export function ContactPage() {
  const { lang } = useParams<{ lang: string }>()
  const currentLang: SupportedLanguage = lang && isSupportedLanguage(lang) ? lang : 'en'
  const isRtl = currentLang === 'ar'
  const { t } = useTranslation(['staticPages', 'footer'])
  const { data: settings } = usePublicSettings()
  const { isAuthenticated } = useAuth()
  const [copiedEmail, setCopiedEmail] = React.useState(false)
  const [copiedWhatsapp, setCopiedWhatsapp] = React.useState(false)

  const content = CONTACT_CONTENT[currentLang]
  const siteUrl = resolveSiteUrl()
  const homeLabel = t('home', { ns: 'staticPages' })

  const breadcrumbItems = [
    { label: homeLabel, href: `/${currentLang}` },
    { label: content.title, current: true },
  ]

  const breadcrumbJsonLd = buildBreadcrumbListJsonLd(
    [
      { name: homeLabel, path: `/${currentLang}` },
      { name: content.title, path: `/${currentLang}/contact` },
    ],
    siteUrl,
  )

  const contactPageJsonLd = buildContactPageJsonLd({
    siteUrl,
    lang: currentLang,
    name: content.title,
    description: content.seo.description,
    settings,
  })

  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number)
  const rawWhatsappDigits = settings?.whatsapp_number?.replace(/[^0-9]/g, '') || null
  const displayWhatsappNumber = rawWhatsappDigits ? `+${rawWhatsappDigits}` : null
  const supportEmail = settings?.support_email?.trim() || null
  const socialHandle = settings?.social_handle?.trim() || null
  const socialLinks = settings?.social_links
  const ticketsHref = isAuthenticated ? `/${currentLang}/account/support` : `/${currentLang}/login`
  const ticketsActionLabel = isAuthenticated
    ? t('ticketsActionSignedIn', { ns: 'staticPages' })
    : t('ticketsActionSignedOut', { ns: 'staticPages' })

  const activeSocialItems = [
    socialLinks?.instagram
      ? {
          key: 'instagram',
          href: socialLinks.instagram,
          label: socialHandle ? `Instagram ${socialHandle}` : 'Instagram',
          icon: FaInstagram,
        }
      : null,
    socialLinks?.facebook
      ? {
          key: 'facebook',
          href: socialLinks.facebook,
          label: socialHandle ? `Facebook ${socialHandle}` : 'Facebook',
          icon: FaFacebook,
        }
      : null,
    socialLinks?.x
      ? {
          key: 'x',
          href: socialLinks.x,
          label: socialHandle ? `X ${socialHandle}` : 'X',
          icon: FaXTwitter,
        }
      : null,
    socialLinks?.tiktok
      ? {
          key: 'tiktok',
          href: socialLinks.tiktok,
          label: socialHandle ? `TikTok ${socialHandle}` : 'TikTok',
          icon: FaTiktok,
        }
      : null,
    socialLinks?.youtube
      ? {
          key: 'youtube',
          href: socialLinks.youtube,
          label: socialHandle ? `YouTube ${socialHandle}` : 'YouTube',
          icon: FaYoutube,
        }
      : null,
    socialLinks?.discord
      ? {
          key: 'discord',
          href: socialLinks.discord,
          label: socialHandle ? `Discord ${socialHandle}` : 'Discord',
          icon: FaDiscord,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null)

  const handleCopyEmail = async () => {
    if (!supportEmail) return
    try {
      await navigator.clipboard.writeText(supportEmail)
      setCopiedEmail(true)
      toast.success(t('emailCopied', { ns: 'staticPages' }))
      window.setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      toast.error(t('emailCopyFailed', { ns: 'staticPages' }))
    }
  }

  const handleCopyWhatsapp = async () => {
    if (!displayWhatsappNumber) return
    try {
      await navigator.clipboard.writeText(displayWhatsappNumber)
      setCopiedWhatsapp(true)
      toast.success(t('whatsappCopied', { ns: 'staticPages' }))
      window.setTimeout(() => setCopiedWhatsapp(false), 2000)
    } catch {
      toast.error(t('whatsappCopyFailed', { ns: 'staticPages' }))
    }
  }

  return (
    <div className="w-full bg-background text-foreground">
      <PageMeta
        title={content.seo.title}
        description={content.seo.description}
        path="/contact"
        lang={currentLang}
      />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={contactPageJsonLd} />

      {/* Band 1: Asymmetric Split Hero + Interactive Issue Router */}
      <section
        aria-labelledby="contact-hero-heading"
        className="w-full border-b border-border/50 bg-background py-10 sm:py-14 lg:py-20"
      >
        <div className="site-container">
          <Breadcrumbs
            items={breadcrumbItems}
            backHref={`/${currentLang}`}
            backLabel={homeLabel}
            className="mb-6 lg:mb-8"
          />

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy & Primary Actions */}
            <div className="space-y-6 text-start lg:col-span-6">
              <h1
                id="contact-hero-heading"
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

              <p className="taste-enter taste-enter-1 flex items-center gap-2 text-sm tabular-nums text-muted-foreground">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                <span>{content.heroFactLine}</span>
              </p>

              <div className="taste-enter taste-enter-2 flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                {whatsappUrl ? (
                  <Button
                    nativeButton={false}
                    size="lg"
                    className="taste-press min-h-11 gap-2 px-5"
                    render={
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />
                    }
                  >
                    <span>{t('whatsappAction', { ns: 'staticPages' })}</span>
                    <FaWhatsapp className="size-4 shrink-0" aria-hidden="true" />
                  </Button>
                ) : null}

                <Button
                  nativeButton={false}
                  variant={whatsappUrl ? 'outline' : 'default'}
                  size="lg"
                  className="taste-press min-h-11 gap-2 px-5"
                  render={<Link to={ticketsHref} />}
                >
                  <span>{ticketsActionLabel}</span>
                  <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Interactive Issue Router (Dealt Moment) */}
            <div className="taste-enter taste-enter-2 rounded-2xl border border-border/60 bg-secondary/30 p-6 text-start sm:p-7 lg:col-span-6">
              <p className="text-sm font-semibold text-foreground">{content.routerHeading}</p>

              <Tabs defaultValue="activation" className="mt-4 gap-5">
                <TabsList className="grid h-auto w-full grid-cols-1 gap-1.5 rounded-xl bg-muted/80 p-1.5 sm:grid-cols-2">
                  {content.quickTopics.map((topic) => (
                    <TabsTrigger
                      key={topic.id}
                      value={topic.id}
                      className="min-h-11 justify-start rounded-lg px-3.5 py-2 text-start text-sm whitespace-normal"
                    >
                      {topic.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {content.quickTopics.map((topic) => {
                  const topicWhatsAppUrl = buildWhatsAppUrl(
                    settings?.whatsapp_number,
                    topic.prefill,
                  )
                  const useTickets =
                    topic.recommendedChannel === 'tickets' || !topicWhatsAppUrl

                  return (
                    <TabsContent key={topic.id} value={topic.id} className="space-y-4 pt-1">
                      <div className="inline-flex items-center gap-2 text-xs font-medium tabular-nums text-muted-foreground">
                        {topic.recommendedChannel === 'tickets' ? (
                          <LifeBuoy className="size-4 shrink-0 text-foreground" aria-hidden="true" />
                        ) : (
                          <FaWhatsapp className="size-4 shrink-0 text-foreground" aria-hidden="true" />
                        )}
                        <span>{topic.channelBadge}</span>
                      </div>

                      <p className="text-sm leading-relaxed text-foreground">{topic.summary}</p>

                      <div className="space-y-2 border-t border-border/50 pt-3">
                        <p className="text-xs font-medium text-muted-foreground">
                          {content.routerPrepareLabel}
                        </p>
                        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                          {topic.prepareItems.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-sm text-muted-foreground"
                            >
                              <CheckCircle2
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        {useTickets ? (
                          <Button
                            nativeButton={false}
                            className="taste-press min-h-11 gap-2"
                            render={<Link to={ticketsHref} />}
                          >
                            <span>{ticketsActionLabel}</span>
                            <ArrowRight
                              className="size-4 shrink-0 rtl:rotate-180"
                              aria-hidden="true"
                            />
                          </Button>
                        ) : (
                          <Button
                            nativeButton={false}
                            className="taste-press min-h-11 gap-2"
                            render={
                              <a
                                href={topicWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            }
                          >
                            <span>{t('whatsappAction', { ns: 'staticPages' })}</span>
                            <FaWhatsapp className="size-4 shrink-0" aria-hidden="true" />
                          </Button>
                        )}

                        {topic.policySlug && topic.policyLinkLabel ? (
                          <Link
                            to={`/${currentLang}/${topic.policySlug}`}
                            className="inline-flex min-h-11 items-center text-sm font-medium text-link underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                          >
                            {topic.policyLinkLabel}
                          </Link>
                        ) : null}
                      </div>
                    </TabsContent>
                  )
                })}
              </Tabs>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Direct Support Channels (Hairline-Divided Architectural Grid) */}
      <section
        aria-labelledby="contact-channels-heading"
        className="w-full border-b border-border/50 bg-secondary/25 py-14 lg:py-20"
      >
        <div className="site-container text-start">
          <div className="max-w-xl space-y-2">
            <h2
              id="contact-channels-heading"
              className={cn(
                'text-2xl font-semibold text-foreground sm:text-3xl',
                isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
              )}
            >
              {content.channelsHeading}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {content.channelsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-0">
            {/* Channel 1: WhatsApp */}
            <div className="flex flex-col justify-between gap-5 lg:pe-8">
              <div className="space-y-3">
                <FaWhatsapp className="size-5 text-foreground" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-foreground">
                  {t('whatsappTitle', { ns: 'staticPages' })}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t('whatsappDesc', { ns: 'staticPages' })}
                </p>
                {displayWhatsappNumber ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background px-3 py-1.5">
                    <span className="truncate text-sm font-medium tabular-nums text-foreground">
                      <bdi dir="ltr">{displayWhatsappNumber}</bdi>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t('copyWhatsapp', { ns: 'staticPages' })}
                      onClick={() => void handleCopyWhatsapp()}
                    >
                      {copiedWhatsapp ? (
                        <Check className="size-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t('whatsappUnavailable', { ns: 'staticPages' })}
                  </p>
                )}
              </div>

              {whatsappUrl ? (
                <div>
                  <Button
                    nativeButton={false}
                    variant="outline"
                    className="taste-press min-h-11 gap-2"
                    render={
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />
                    }
                  >
                    <span>{t('whatsappAction', { ns: 'staticPages' })}</span>
                    <FaWhatsapp className="size-4 shrink-0" aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Channel 2: Account Support Tickets */}
            <div className="flex flex-col justify-between gap-5 border-t border-border/50 pt-8 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8 lg:pe-8">
              <div className="space-y-3">
                <LifeBuoy className="size-5 text-foreground" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-foreground">
                  {t('ticketsTitle', { ns: 'staticPages' })}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t('ticketsDesc', { ns: 'staticPages' })}
                </p>
              </div>

              <div>
                <Button
                  nativeButton={false}
                  variant="outline"
                  className="taste-press min-h-11 gap-2"
                  render={<Link to={ticketsHref} />}
                >
                  <span>{ticketsActionLabel}</span>
                  <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Channel 3: Email Support */}
            <div className="flex flex-col justify-between gap-5 border-t border-border/50 pt-8 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-8">
              <div className="space-y-3">
                <Mail className="size-5 text-foreground" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-foreground">
                  {t('emailTitle', { ns: 'staticPages' })}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t('emailDesc', { ns: 'staticPages' })}
                </p>

                {supportEmail ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background px-3 py-1.5">
                    <span className="truncate text-sm font-medium text-foreground">
                      <bdi dir="ltr">{supportEmail}</bdi>
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-9 shrink-0"
                      aria-label={t('copyEmail', { ns: 'staticPages' })}
                      onClick={() => void handleCopyEmail()}
                    >
                      {copiedEmail ? (
                        <Check className="size-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="size-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {t('emailUnavailable', { ns: 'staticPages' })}
                  </p>
                )}
              </div>

              {supportEmail ? (
                <div>
                  <Button
                    nativeButton={false}
                    variant="outline"
                    className="taste-press min-h-11 gap-2"
                    render={<a href={`mailto:${supportEmail}`} />}
                  >
                    <span>{t('emailAction', { ns: 'staticPages' })}</span>
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Hours, Response Times & Store Details */}
      <section
        aria-labelledby="contact-hours-heading"
        className="w-full bg-background py-14 lg:py-20"
      >
        <div className="site-container text-start">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Hours & Response SLA Table */}
            <div className="space-y-6 lg:col-span-7">
              <h2
                id="contact-hours-heading"
                className={cn(
                  'text-2xl font-semibold text-foreground sm:text-3xl',
                  isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                )}
              >
                {content.hoursHeading}
              </h2>

              <dl className="m-0 divide-y divide-border/50 border-y border-border/50">
                <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <dt className="text-sm text-muted-foreground">
                    {t('hoursTitle', { ns: 'staticPages' })}
                  </dt>
                  <dd className="text-sm font-medium tabular-nums text-foreground sm:text-end">
                    {content.hoursValue}
                  </dd>
                </div>

                {content.responseTimes.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <dt className="text-sm text-muted-foreground">{item.label}</dt>
                    <dd className="text-sm font-medium tabular-nums text-foreground sm:text-end">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-sm leading-relaxed text-muted-foreground">{content.hoursNote}</p>
            </div>

            {/* Store Details, Official Channels & Related Policies */}
            <div className="space-y-8 border-t border-border/50 pt-10 lg:col-span-5 lg:border-t-0 lg:border-s lg:pt-0 lg:ps-10">
              <div className="space-y-4">
                <h2
                  className={cn(
                    'text-2xl font-semibold text-foreground',
                    isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                  )}
                >
                  {content.storeHeading}
                </h2>

                <dl className="m-0 divide-y divide-border/50 border-y border-border/50">
                  {content.businessFields.map((field, index) => (
                    <div
                      key={index}
                      className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
                    >
                      <dt className="text-muted-foreground">{field.label}</dt>
                      <dd className="font-medium text-foreground">
                        {field.isLtr ? <bdi dir="ltr">{field.value}</bdi> : field.value}
                      </dd>
                    </div>
                  ))}
                  {supportEmail ? (
                    <div className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm">
                      <dt className="text-muted-foreground">
                        {t('emailTitle', { ns: 'staticPages' })}
                      </dt>
                      <dd className="font-medium text-foreground">
                        <a
                          href={`mailto:${supportEmail}`}
                          className="text-link underline-offset-4 hover:underline"
                        >
                          <bdi dir="ltr">{supportEmail}</bdi>
                        </a>
                      </dd>
                    </div>
                  ) : null}
                </dl>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {content.businessNote}
                </p>
              </div>

              {activeSocialItems.length > 0 || socialHandle ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    {t('socialTitle', { ns: 'staticPages' })}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {activeSocialItems.map((item) => {
                      const Icon = item.icon
                      return (
                        <a
                          key={item.key}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={item.label}
                          className="taste-lift flex size-11 items-center justify-center rounded-xl border border-border/60 bg-background text-muted-foreground hover:border-foreground/30 hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </a>
                      )
                    })}
                    {socialHandle ? (
                      <span
                        dir="ltr"
                        className="ms-1 text-xs font-medium text-muted-foreground select-all"
                      >
                        {socialHandle}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="space-y-3 border-t border-border/50 pt-6">
                <h3 className="text-sm font-semibold text-foreground">{content.policiesHeading}</h3>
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
          </div>
        </div>
      </section>
    </div>
  )
}
