import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { PageMeta } from '../components/seo/page-meta'
import { RegisterForm } from '../features/auth/components/register-form'
import { AuthLayout } from '../features/auth/components/auth-layout'

export function RegisterRoute() {
  const { lang } = useParams<{ lang: string }>()
  const { t, i18n } = useTranslation('seo')
  const currentLang = lang === 'ar' || (lang !== 'en' && i18n.language === 'ar') ? 'ar' : 'en'

  return (
    <>
      <PageMeta
        title={t('routes.register.title')}
        description={t('routes.register.description')}
        path="/register"
        lang={currentLang}
        noIndex
      />
      <AuthLayout className="max-w-lg">
        <RegisterForm />
      </AuthLayout>
    </>
  )
}
