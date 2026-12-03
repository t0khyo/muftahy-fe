import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { JsonLd } from '../../../components/seo/json-ld'
import { PageMeta } from '../../../components/seo/page-meta'
import { resolveSiteUrl } from '../../../components/seo/site-url'
import { usePublicSettings } from '../../settings/hooks/use-public-settings'
import {
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from '../../../seo/structured-data'
import {
  DEFAULT_HOME_CONFIG,
  type HomeConfig,
  type ProductRailSectionConfig,
} from '../home.config'
import { HeroSection } from './hero-section'
import { BrowseSection } from './browse-section'
import { CategoryTiles } from './category-tiles'
import { PlatformStrip } from './platform-strip'
import { TrustStrip } from './trust-strip'
import { FaqSection } from './faq-section'
import { BundlesSection } from './bundles-section'
import { HowItWorksSection } from './how-it-works-section'
import { SocialProofSection } from './social-proof-section'
import { SupportSection } from './support-section'
import { ProductRail } from '../../products/components/product-rail'

export interface HomePageProps {
  config?: HomeConfig
  renderProductRail?: (
    props: ProductRailSectionConfig & { className?: string },
  ) => React.ReactNode
}

export function HomePage({
  config = DEFAULT_HOME_CONFIG,
  renderProductRail = (props) => <ProductRail {...props} />,
}: HomePageProps) {
  const { t, i18n } = useTranslation(['home', 'common', 'seo'])
  const { data: settings } = usePublicSettings()
  const currentLang = i18n.language === 'ar' ? 'ar' : 'en'
  const siteUrl = resolveSiteUrl()
  const faqSection = config.sections.find(
    (section): section is Extract<typeof section, { type: 'faq' }> =>
      section.type === 'faq' && section.enabled,
  )
  const faqJsonLd = faqSection
    ? buildFaqPageJsonLd(
        faqSection.items.map((item) => ({
          question: t(`faq.${item.questionKey}`, { ns: 'home', defaultValue: '' }),
          answer: t(`faq.${item.answerKey}`, { ns: 'home', defaultValue: '' }),
        })),
      )
    : null

  // Filter only enabled sections from configuration
  const enabledSections = React.useMemo(
    () => config.sections.filter((s) => s.enabled),
    [config.sections],
  )

  return (
    <div className="w-full">
      <PageMeta
        title={t('routes.home.title', { ns: 'seo' })}
        description={t('routes.home.description', { ns: 'seo' })}
        path=""
        lang={currentLang}
      />
      <JsonLd
        data={buildOrganizationJsonLd({
          siteUrl,
          lang: currentLang,
          settings,
        })}
      />
      <JsonLd data={buildWebSiteJsonLd({ siteUrl, lang: currentLang })} />
      {faqJsonLd ? <JsonLd data={faqJsonLd} /> : null}

      {/* Render sections in exact config order with alternating background and secondary bands */}
      {enabledSections.map((section, index) => {
        const bandBg = index % 2 === 0 ? 'bg-background' : 'bg-secondary/40'

        switch (section.type) {
          case 'hero':
            return (
              <HeroSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'browse':
            return (
              <BrowseSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'category-tiles':
            return (
              <CategoryTiles
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'platform-strip':
            return (
              <PlatformStrip
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'product-rail':
            return renderProductRail ? (
              <React.Fragment key={section.id}>
                {renderProductRail({ ...section, className: bandBg })}
              </React.Fragment>
            ) : null

          case 'trust-strip':
            return (
              <TrustStrip
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'faq':
            return (
              <FaqSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'bundles':
            return (
              <BundlesSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'how-it-works':
            return (
              <HowItWorksSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'social-proof':
            return (
              <SocialProofSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          case 'support':
            return (
              <SupportSection
                key={section.id}
                config={section}
                className={bandBg}
              />
            )

          default:
            return null
        }
      })}
    </div>
  )
}

