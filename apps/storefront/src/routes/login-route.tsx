import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { PageMeta } from '../components/seo/page-meta'
import { LoginForm } from '../features/auth/components/login-form'
import { AuthLayout } from '../features/auth/components/auth-layout'

export function LoginRoute() {
  const { lang } = useParams<{ lang: string }>()
  const { t, i18n } = useTranslation('seo')
  const currentLang = lang === 'ar' || (lang !== 'en' && i18n.language === 'ar') ? 'ar' : 'en'

  return (
    <>
      <PageMeta
        title={t('routes.login.title')}
        description={t('routes.login.description')}
        path="/login"
        lang={currentLang}
        noIndex
      />
      <AuthLayout>
        <LoginForm />
      </AuthLayout>
    </>
  )
}
