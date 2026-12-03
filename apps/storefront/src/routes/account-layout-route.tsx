import { useTranslation } from 'react-i18next'
import { useLocation, useParams } from 'react-router'
import { PageMeta } from '../components/seo/page-meta'
import { AccountGuard } from '../features/account/components/account-guard'
import { AccountLayout } from '../features/account/components/account-layout'

export function AccountLayoutRoute() {
  const { lang } = useParams<{ lang: string }>()
  const { pathname } = useLocation()
  const { t, i18n } = useTranslation('seo')
  const currentLang = lang === 'ar' || (lang !== 'en' && i18n.language === 'ar') ? 'ar' : 'en'
  const subPath = pathname.replace(/^\/(ar|en)(?=\/|$)/, '') || '/account'

  return (
    <>
      <PageMeta
        title={t('routes.account.title')}
        description={t('routes.account.description')}
        path={subPath}
        lang={currentLang}
        noIndex
      />
      <AccountGuard>
        <AccountLayout />
      </AccountGuard>
    </>
  )
}
