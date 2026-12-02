import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '../../../lib/zod-resolver'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Loader2, AlertCircle, ArrowRight } from 'lucide-react'
import { z } from 'zod'
import type { PasswordResetRequest } from '@workspace/domain/schemas/auth'
import { getAuthService } from '@workspace/api/factory'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import { Alert, AlertDescription } from '@workspace/ui/components/alert'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field'
import { RecoverySteps } from './recovery-steps'

export interface ForgotPasswordFormProps {
  initialEmail?: string
  lastSentEmail?: string
  onCodeSent: (email: string) => void
}

export function ForgotPasswordForm({
  initialEmail = '',
  lastSentEmail = '',
  onCodeSent,
}: ForgotPasswordFormProps) {
  const { t } = useTranslation('auth')
  const { lang = 'ar' } = useParams<{ lang: string }>()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [retrySeconds, setRetrySeconds] = React.useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const authService = React.useMemo(() => getAuthService('storefront'), [])

  const resetRequestSchema = React.useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t('errors.invalidEmail')).toLowerCase(),
      }),
    [t],
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordResetRequest>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: {
      email: initialEmail,
    },
  })

  React.useEffect(() => {
    if (retrySeconds === null || retrySeconds <= 0) return
    const timer = setInterval(() => {
      setRetrySeconds((prev) => (prev && prev > 1 ? prev - 1 : null))
    }, 1000)
    return () => clearInterval(timer)
  }, [retrySeconds])

  const onSubmit = async (data: PasswordResetRequest) => {
    if (retrySeconds !== null) return
    const normalizedEmail = data.email.toLowerCase().trim()
    if (lastSentEmail && normalizedEmail === lastSentEmail.toLowerCase().trim()) {
      onCodeSent(data.email)
      return
    }

    setServerError(null)
    setIsSubmitting(true)

    try {
      await authService.requestPasswordReset(data)
      onCodeSent(data.email)
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.errorCode === 'OTP_COOLDOWN_ACTIVE') {
          onCodeSent(data.email)
          return
        }
        if (err.status === 429 && err.retryAfter) {
          setRetrySeconds(err.retryAfter)
          setServerError(t('errors.RATE_LIMIT_EXCEEDED', { seconds: err.retryAfter }))
        } else {
          setServerError(err.message || t('errors.GENERIC_ERROR'))
        }
      } else {
        setServerError(err instanceof Error ? err.message : t('errors.GENERIC_ERROR'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="w-full max-w-md mx-auto gap-6 py-6 border-border/80 shadow-sm">
        <CardHeader className="px-6 text-center space-y-2">
          <RecoverySteps currentStep={1} />

          <CardTitle className="text-xl font-bold tracking-tight font-heading">
            {t('forgotPasswordTitle')}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {t('forgotPasswordDescription')}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6">
          {serverError && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="size-4" />
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="forgot-email">{t('email')}</FieldLabel>
                <Input
                  id="forgot-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder={t('emailPlaceholder')}
                  /* Explicit physical LTR direction: email addresses are always in Latin script */
                  className="h-10 text-start [direction:ltr]"
                  {...register('email')}
                  disabled={isSubmitting || retrySeconds !== null}
                />
                {errors.email && <FieldError>{errors.email.message}</FieldError>}
              </Field>

              <Field>
                <Button
                  type="submit"
                  className="h-10 w-full active:scale-[0.98] transition-transform"
                  disabled={isSubmitting || retrySeconds !== null}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" />
                      <span>{t('sending')}</span>
                    </span>
                  ) : retrySeconds !== null ? (
                    <span className="tabular-nums">
                      {t('resendCooldown', { seconds: retrySeconds })}
                    </span>
                  ) : (
                    <span>{t('sendResetCode')}</span>
                  )}
                </Button>
                <FieldDescription className="text-center pt-1">
                  <Link
                    to={`/${lang}/login`}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground font-medium transition-colors no-underline"
                  >
                    <span>{t('backToSignIn')}</span>
                    <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
