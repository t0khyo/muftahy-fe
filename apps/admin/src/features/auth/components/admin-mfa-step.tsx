import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, Loader2, ShieldCheck } from 'lucide-react'
import type {
  AdminLoginResponse,
  AdminMfaEnrollSetupResponse,
  AdminMfaVerifyRequest,
} from '@workspace/domain/schemas/auth'
import { Button } from '@workspace/ui/components/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/components/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@workspace/ui/components/input-otp'
import { cn } from '@workspace/ui/lib/utils'
import { FormErrorAlert } from '../../../components/feedback/form-error-alert'
import { resolveApiError } from '../../../lib/api-feedback'

export interface AdminMfaStepProps {
  challenge: AdminLoginResponse
  setupEnrollment: (challengeToken: string) => Promise<AdminMfaEnrollSetupResponse>
  confirmEnrollment: (payload: AdminMfaVerifyRequest) => Promise<void>
  verifyMfa: (payload: AdminMfaVerifyRequest) => Promise<void>
  onSuccess: () => void
  onBack: () => void
  className?: string
}

export function AdminMfaStep({
  challenge,
  setupEnrollment,
  confirmEnrollment,
  verifyMfa,
  onSuccess,
  onBack,
  className,
}: AdminMfaStepProps) {
  const { t } = useTranslation(['admin', 'auth'])
  const [code, setCode] = React.useState('')
  const [setupData, setSetupData] = React.useState<AdminMfaEnrollSetupResponse | null>(null)
  const [isSetupFailed, setIsSetupFailed] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [secretCopied, setSecretCopied] = React.useState(false)

  const isEnrollment = challenge.mfa_enrollment_required
  const isLoadingSetup = isEnrollment && setupData === null && !isSetupFailed

  React.useEffect(() => {
    if (!isEnrollment) {
      return
    }
    let mounted = true
    setupEnrollment(challenge.challenge_token)
      .then((data) => {
        if (mounted) {
          setSetupData(data)
          setIsSetupFailed(false)
        }
      })
      .catch((err) => {
        if (mounted) {
          const resolved = resolveApiError(err, 'auth:errors.GENERIC_ERROR')
          setServerError(resolved.message)
          setIsSetupFailed(true)
        }
      })
    return () => {
      mounted = false
    }
  }, [challenge.challenge_token, isEnrollment, setupEnrollment])

  const handleCopySecret = async () => {
    if (!setupData?.secret) return
    try {
      await navigator.clipboard.writeText(setupData.secret)
      setSecretCopied(true)
      window.setTimeout(() => setSecretCopied(false), 2000)
    } catch {
      // Ignore clipboard permission failures
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6 || isSubmitting) return

    setServerError(null)
    setIsSubmitting(true)
    try {
      const payload: AdminMfaVerifyRequest = {
        challenge_token: challenge.challenge_token,
        code,
      }
      if (isEnrollment) {
        await confirmEnrollment(payload)
      } else {
        await verifyMfa(payload)
      }
      onSuccess()
    } catch (err) {
      const resolved = resolveApiError(err, 'auth:errors.GENERIC_ERROR')
      setServerError(resolved.message)
      setCode('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <Card className="gap-6 py-6 border-border/80 shadow-sm">
        <CardHeader className="px-6 text-center space-y-1.5">
          <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            {isEnrollment ? t('admin:mfa.enrollTitle') : t('admin:mfa.verifyTitle')}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {isEnrollment ? t('admin:mfa.enrollSubtitle') : t('admin:mfa.verifySubtitle')}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 space-y-4">
          <FormErrorAlert clientError={serverError} />

          {isEnrollment && isLoadingSetup && (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              <span>{t('admin:mfa.loadingSetup')}</span>
            </div>
          )}

          {isEnrollment && !isLoadingSetup && setupData && (
            <div className="space-y-3 rounded-lg border border-border/80 bg-muted/30 p-4">
              <div className="flex justify-center rounded-md bg-background p-3 border border-border/60">
                <QRCodeSVG value={setupData.otpauth_uri} size={176} />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground text-start">
                  {t('admin:mfa.manualSecretLabel')}
                </p>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2">
                  {/* Physical LTR orientation preserves Base32 authenticator setup secret ordering */}
                  <code dir="ltr" className="text-xs font-mono break-all text-foreground">
                    {setupData.secret}
                  </code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={handleCopySecret}
                    aria-label={t('admin:mfa.copySecret')}
                  >
                    {secretCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="admin-mfa-code" className="justify-center">
                  {t('admin:mfa.codeLabel')}
                </FieldLabel>
                {/* Physical LTR orientation keeps 6-digit TOTP entry left-to-right */}
                <div dir="ltr" className="flex justify-center pt-1">
                  <InputOTP
                    id="admin-mfa-code"
                    maxLength={6}
                    value={code}
                    onChange={setCode}
                    disabled={isSubmitting || isLoadingSetup}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator />
                    <InputOTPGroup>
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
              </Field>

              <Field className="space-y-2">
                <Button
                  type="submit"
                  className="h-10 w-full font-medium cursor-pointer shadow-xs"
                  disabled={code.length !== 6 || isSubmitting || isLoadingSetup}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t('admin:mfa.verifying')}</span>
                    </span>
                  ) : (
                    <span>
                      {isEnrollment ? t('admin:mfa.confirmEnrollAction') : t('admin:mfa.verifyAction')}
                    </span>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={onBack}
                  disabled={isSubmitting}
                >
                  {t('admin:mfa.backToLogin')}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
