import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, ArrowRight, CheckCircle2, Info, Mail } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa6'
import { buildWhatsAppUrl } from '@workspace/domain/schemas/settings'
import { isSupportedLanguage, type SupportedLanguage } from '@workspace/i18n/config'
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/components/alert'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { usePublicSettings } from '../../settings/hooks/use-public-settings'
import type { PolicyDocument } from '../types'
import { StaticPageLayout } from './static-page-layout'

export interface PolicyDocumentPageProps {
  document: PolicyDocument
}

export function PolicyDocumentPage({ document }: PolicyDocumentPageProps) {
  const { lang } = useParams<{ lang: string }>()
  const currentLang: SupportedLanguage = lang && isSupportedLanguage(lang) ? lang : 'en'
  const isRtl = currentLang === 'ar'
  const { t } = useTranslation(['staticPages'])
  const { data: settings } = usePublicSettings()

  const content = document.locales[currentLang]
  const tocItems = content.sections.map((section) => ({
    id: section.id,
    label: section.heading,
  }))

  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number)
  const supportEmail = settings?.support_email?.trim() || null

  const closingSupportBlock = (
    <div className="space-y-5 text-start">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">
          {t('needHelpTitle', { ns: 'staticPages' })}
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          {t('needHelpDesc', { ns: 'staticPages' })}
        </p>
        {supportEmail ? (
          <p className="text-sm text-muted-foreground">
            <a
              href={`mailto:${supportEmail}`}
              className="text-link underline-offset-4 hover:underline"
            >
              <bdi dir="ltr">{supportEmail}</bdi>
            </a>
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        {whatsappUrl ? (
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
        ) : null}

        {supportEmail ? (
          <Button
            nativeButton={false}
            variant="outline"
            className="taste-press min-h-11 gap-2"
            render={<a href={`mailto:${supportEmail}`} />}
          >
            <span>{t('emailAction', { ns: 'staticPages' })}</span>
            <Mail className="size-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : null}

        <Button
          nativeButton={false}
          className="taste-press min-h-11 gap-2"
          render={<Link to={`/${currentLang}/contact`} />}
        >
          <span>{t('contactSupport', { ns: 'staticPages' })}</span>
          <ArrowRight className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )

  return (
    <StaticPageLayout
      slug={document.slug}
      title={content.title}
      subtitle={content.subtitle}
      seoTitle={content.seo.title}
      seoDescription={content.seo.description}
      lastUpdatedIso={document.lastUpdatedIso}
      tocItems={tocItems}
      closingStartSlot={closingSupportBlock}
    >
      {/* Summary Highlights */}
      {content.summaryHighlights && content.summaryHighlights.length > 0 ? (
        <div className="rounded-2xl border border-border/60 bg-secondary/25 p-6">
          <h2 className="mb-3 text-base font-semibold text-foreground">
            {t('summaryTitle', { ns: 'staticPages' })}
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {content.summaryHighlights.map((point, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
              >
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-foreground"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Policy Sections (Hairline-Divided Editorial Prose) */}
      <div className="divide-y divide-border/50">
        {content.sections.map((section) => {
          const headingId = `heading-${section.id}`
          const isWarning = section.callout?.variant === 'warning'

          return (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={headingId}
              className="scroll-mt-24 space-y-4 py-8 first:pt-0 last:pb-0"
            >
              <h2
                id={headingId}
                className={cn(
                  'text-xl font-semibold text-foreground sm:text-2xl',
                  isRtl ? 'leading-snug tracking-normal' : 'leading-tight tracking-tight',
                )}
              >
                {section.heading}
              </h2>

              <div className="space-y-3">
                {section.paragraphs.map((paragraph, pIndex) => (
                  <p
                    key={pIndex}
                    className="text-sm leading-relaxed text-muted-foreground sm:text-base"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 ? (
                <ul className="ms-5 list-disc space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {section.bullets.map((bullet, bIndex) => (
                    <li key={bIndex}>{bullet}</li>
                  ))}
                </ul>
              ) : null}

              {section.callout ? (
                <Alert className="rounded-xl border-border/60 bg-secondary/30 p-4">
                  {isWarning ? (
                    <AlertTriangle className="size-4 text-warning" aria-hidden="true" />
                  ) : (
                    <Info className="size-4 text-info" aria-hidden="true" />
                  )}
                  <AlertTitle className="text-sm font-semibold text-foreground">
                    {section.callout.title}
                  </AlertTitle>
                  <AlertDescription className="text-sm leading-relaxed text-muted-foreground">
                    {section.callout.body}
                  </AlertDescription>
                </Alert>
              ) : null}
            </section>
          )
        })}
      </div>
    </StaticPageLayout>
  )
}
