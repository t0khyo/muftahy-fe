import { useLocation, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageMeta } from '../components/seo/page-meta'
import { NotFoundPage } from '../features/not-found/not-found-page'

export function NotFoundRoute() {
  const { lang } = useParams<{ lang: string }>()
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation('seo')
  const currentLang = lang === 'ar' || (lang !== 'en' && i18n.language === 'ar') ? 'ar' : 'en'
  const subPath = pathname.replace(/^\/(ar|en)(?=\/|$)/, '')

  return (
    <>
      <PageMeta
        title={t('routes.notFound.title')}
        description={t('routes.notFound.description')}
        path={subPath}
        lang={currentLang}
        noIndex
      />
      <NotFoundPage />
    </>
  )
}

