import * as React from 'react'
import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { PageMeta } from '../components/seo/page-meta'
import { ForgotPasswordForm } from '../features/auth/components/forgot-password-form'
import { ResetPasswordConfirmForm } from '../features/auth/components/reset-password-confirm-form'
import { AuthLayout } from '../features/auth/components/auth-layout'

export function ForgotPasswordRoute() {
  const { lang } = useParams<{ lang: string }>()
  const { t, i18n } = useTranslation(['auth', 'seo'])
  const currentLang = lang === 'ar' || (lang !== 'en' && i18n.language === 'ar') ? 'ar' : 'en'
  const [sentEmail, setSentEmail] = React.useState<string | null>(null)
  const [draftEmail, setDraftEmail] = React.useState('')

  return (
    <>
      <PageMeta
        title={t('routes.forgotPassword.title', { ns: 'seo' })}
        description={t('routes.forgotPassword.description', { ns: 'seo' })}
        path="/forgot-password"
        lang={currentLang}
        noIndex
      />
      <AuthLayout
      panelHeadline={t('recoveryPanelHeadline')}
      panelTagline={t('recoveryPanelTagline')}
    >
      {sentEmail ? (
        <ResetPasswordConfirmForm
          email={sentEmail}
          onChangeEmail={() => setSentEmail(null)}
        />
      ) : (
        <ForgotPasswordForm
          initialEmail={draftEmail}
          lastSentEmail={draftEmail}
          onCodeSent={(email) => {
            setDraftEmail(email)
            setSentEmail(email)
          }}
        />
      )}
      </AuthLayout>
    </>
  )
}
