import { useTranslation } from 'react-i18next'
import { PageMeta } from '../components/seo/page-meta'
import { DesignPage } from '../features/design/design-page'

export function DesignRoute() {
  const { t, i18n } = useTranslation('seo')
  const currentLang = i18n.language === 'ar' ? 'ar' : 'en'

  return (
    <>
      <PageMeta
        title={t('routes.design.title')}
        description={t('routes.design.description')}
        path="/design"
        lang={currentLang}
        noIndex
      />
      <DesignPage />
    </>
  )
}

