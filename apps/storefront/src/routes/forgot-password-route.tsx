import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { ForgotPasswordForm } from '../features/auth/components/forgot-password-form'
import { ResetPasswordConfirmForm } from '../features/auth/components/reset-password-confirm-form'
import { AuthLayout } from '../features/auth/components/auth-layout'

export function ForgotPasswordRoute() {
  const { t } = useTranslation('auth')
  const [sentEmail, setSentEmail] = React.useState<string | null>(null)
  const [draftEmail, setDraftEmail] = React.useState('')

  return (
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
  )
}
