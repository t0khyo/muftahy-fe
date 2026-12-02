import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { z } from 'zod'
import { cn } from '@workspace/ui/lib/utils'
import type { AdminLoginResponse, LoginRequest } from '@workspace/domain/schemas/auth'
import { formatNumber } from '@workspace/domain/formatters/number'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@workspace/ui/components/input-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field'
import { FormErrorAlert } from '../../../components/feedback/form-error-alert'
import { resolveApiError } from '../../../lib/api-feedback'
import { getStorefrontUrl } from '../../../lib/storefront-url'
import { useAdminAuth } from '../hooks/use-admin-auth'
import { getSanitizedReturnUrl } from '../lib/sanitize-return-to'
import { AdminMfaStep } from './admin-mfa-step'

export type AdminLoginFormProps = React.ComponentProps<'div'>

export function AdminLoginForm({ className, ...props }: AdminLoginFormProps) {
  const { t, i18n } = useTranslation(['admin', 'auth'])
  const { lang = 'en' } = useParams<{ lang: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    login,
    setupAdminMfaEnrollment,
    confirmAdminMfaEnrollment,
    verifyAdminMfa,
    clearMfaChallenge,
  } = useAdminAuth()

  const [showPassword, setShowPassword] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [retrySeconds, setRetrySeconds] = React.useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [pendingChallenge, setPendingChallenge] = React.useState<AdminLoginResponse | null>(null)

  const returnUrl = React.useMemo(() => getSanitizedReturnUrl(searchParams, lang), [searchParams, lang])
  const initialEmail = searchParams.get('email') || ''

  const loginSchema = React.useMemo(
    () =>
      z.object({
        email: z.string().trim().email(t('auth:errors.invalidEmail')).toLowerCase(),
        password: z.string().min(1, t('auth:errors.passwordRequired')),
      }),
    [t],
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: initialEmail,
      password: '',
    },
  })

  // Rate-limit countdown timer
  React.useEffect(() => {
    if (retrySeconds === null || retrySeconds <= 0) return
    const timer = setInterval(() => {
      setRetrySeconds((prev) => (prev && prev > 1 ? prev - 1 : null))
    }, 1000)
    return () => clearInterval(timer)
  }, [retrySeconds])

  const onSubmit = async (data: LoginRequest) => {
    if (retrySeconds !== null) return
    setServerError(null)
    setIsSubmitting(true)

    try {
      const challenge = await login(data)
      setPendingChallenge(challenge)
    } catch (err) {
      const resolved = resolveApiError(err, 'auth:errors.GENERIC_ERROR')
      if (resolved.isRateLimited) {
        setRetrySeconds(resolved.retryAfter ?? 60)
      }
      setServerError(resolved.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (pendingChallenge) {
    return (
      <AdminMfaStep
        challenge={pendingChallenge}
        setupEnrollment={setupAdminMfaEnrollment}
        confirmEnrollment={confirmAdminMfaEnrollment}
        verifyMfa={verifyAdminMfa}
        onSuccess={() => navigate(returnUrl, { replace: true })}
        onBack={() => {
          setPendingChallenge(null)
          clearMfaChallenge()
        }}
        className={className}
      />
    )
  }

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="gap-6 py-6 border-border/80 shadow-sm">
        <CardHeader className="px-6 text-center space-y-1.5">
          <CardTitle className="text-xl font-bold tracking-tight">
            {t('admin:signInTitle', 'Merchant Login')}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {t('admin:signInSubtitle', 'Sign in to access the merchant management dashboard')}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 space-y-4">
          <FormErrorAlert clientError={serverError} />

          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="admin-email">{t('auth:email')}</FieldLabel>
                <Input
                  id="admin-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder={t('auth:emailPlaceholder')}
                  /* Explicit physical LTR direction: email addresses are always in Latin script */
                  className="h-10 text-start [direction:ltr]"
                  {...register('email')}
                  disabled={isSubmitting || retrySeconds !== null}
                />
                {errors.email && <FieldError>{errors.email.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="admin-password">{t('auth:password')}</FieldLabel>
                {/* Explicit LTR group direction: password text and its trailing toggle stay aligned at the field end */}
                <InputGroup dir="ltr" className="h-10">
                  <InputGroupInput
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="current-password"
                    placeholder={t('auth:passwordPlaceholder')}
                    /* Explicit physical LTR direction: passwords are typed in Latin script */
                    className="text-start [direction:ltr]"
                    {...register('password')}
                    disabled={isSubmitting || retrySeconds !== null}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      size="icon-xs"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? t('auth:hidePassword') : t('auth:showPassword')}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {errors.password && <FieldError>{errors.password.message}</FieldError>}
              </Field>

              <Field>
                <Button
                  type="submit"
                  className="h-10 w-full active:translate-y-px transition-all font-medium cursor-pointer shadow-xs"
                  disabled={isSubmitting || retrySeconds !== null}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{t('auth:signingIn')}</span>
                    </span>
                  ) : retrySeconds !== null ? (
                    <span className="tabular-nums">
                      {t('auth:resendCooldown', {
                        seconds: formatNumber(retrySeconds, {
                          locale: i18n.language || 'en',
                          useGrouping: false,
                        }),
                      })}
                    </span>
                  ) : (
                    <span>{t('auth:signIn')}</span>
                  )}
                </Button>
                <FieldDescription className="text-center pt-1">
                  {t('admin:lookingForStore', 'Looking to shop?')}{' '}
                  <a
                    href={getStorefrontUrl(`/${lang}`)}
                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                  >
                    {t('admin:visitStorefront', 'Visit the Storefront')}
                  </a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
