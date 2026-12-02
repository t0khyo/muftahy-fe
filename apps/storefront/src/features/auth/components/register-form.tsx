import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '../../../lib/zod-resolver'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import { applyLanguage, fromBackendLocale } from '@workspace/i18n/config'
import { cn } from '@workspace/ui/lib/utils'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@workspace/ui/components/input-group'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import { Alert, AlertDescription, AlertTitle } from '@workspace/ui/components/alert'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@workspace/ui/components/field'
import { useAuth } from '../hooks/use-auth'
import { cancelGoogleOneTap, useGoogleAuth } from '../hooks/use-google-auth'
import { getSanitizedReturnUrl } from '../lib/sanitize-return-to'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'

type ClientRegisterInput = {
  full_name: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
}

export type RegisterFormProps = React.ComponentProps<'div'>

export function RegisterForm({ className, ...props }: RegisterFormProps) {
  const { t } = useTranslation('auth')
  const { lang = 'ar' } = useParams<{ lang: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { register: registerAuth, loginWithGoogle } = useAuth()

  const [serverError, setServerError] = React.useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)

  const returnUrl = React.useMemo(() => getSanitizedReturnUrl(searchParams, lang), [searchParams, lang])

  const clientRegisterSchema = React.useMemo(
    () =>
      z
        .object({
          full_name: z.string().trim().min(2, t('errors.fullNameRequired')).max(255),
          email: z.string().trim().email(t('errors.invalidEmail')).toLowerCase(),
          password: z.string().min(8, t('errors.passwordTooShort')).max(128),
          confirmPassword: z.string().min(1, t('errors.confirmPasswordRequired')),
          phone: z.string().trim().max(20, t('errors.phoneTooLong')).optional(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t('errors.passwordMismatch'),
          path: ['confirmPassword'],
        }),
    [t],
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientRegisterInput>({
    resolver: zodResolver(clientRegisterSchema),
    defaultValues: {
      full_name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
    },
  })

  const { signInWithGoogle, isAvailable: isGoogleAvailable, isLoading: isGoogleLoading, isInApp } = useGoogleAuth({
    onSuccess: async ({ code, state }) => {
      setServerError(null)
      try {
        const profile = await loginWithGoogle({ code, state })
        const targetLang = profile?.preferred_locale ? fromBackendLocale(profile.preferred_locale) : lang
        if (targetLang !== lang && (targetLang === 'ar' || targetLang === 'en')) {
          applyLanguage(targetLang)
        }
        const targetUrl = returnUrl.replace(/^\/(?:ar|en)(?=\/|$)/, `/${targetLang}`)
        navigate(targetUrl, { replace: true })
      } catch (err) {
        setServerError(err instanceof Error ? err.message : t('errors.GENERIC_ERROR'))
      }
    },
    onError: (err) => {
      setServerError(err.message || t('errors.GENERIC_ERROR'))
    },
  })

  const onSubmit = async (data: ClientRegisterInput) => {
    setServerError(null)
    setIsSubmitting(true)

    try {
      const result = await registerAuth({
        email: data.email,
        password: data.password,
        full_name: data.full_name,
        phone: data.phone || null,
      })

      if (result.autoLoginFailed) {
        navigate(
          `/${lang}/login?email=${encodeURIComponent(data.email)}&message=${encodeURIComponent(
            t('registrationAutoLoginFailed')
          )}`,
          { replace: true }
        )
      } else {
        navigate(returnUrl, { replace: true })
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.errorCode === 'EMAIL_ALREADY_EXISTS') {
          setServerError(t('errors.EMAIL_ALREADY_EXISTS'))
        } else {
          setServerError(err.message || t('errors.GENERIC_ERROR'))
        }
      } else {
        setServerError(t('errors.GENERIC_ERROR'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-bold tracking-tight">{t('createYourAccount')}</CardTitle>
          <CardDescription>{t('enterEmailToCreate')}</CardDescription>
        </CardHeader>
        <CardContent>
          {serverError && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="size-4" />
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          {isInApp && (
            <Alert className="mb-4 border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200">
              <AlertCircle className="size-4 text-amber-600 dark:text-amber-400" />
              <AlertTitle>{t('inAppBrowserWarningTitle')}</AlertTitle>
              <AlertDescription className="text-xs">{t('inAppBrowserWarning')}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} onInput={cancelGoogleOneTap}>
            <FieldGroup>
              <Field>
                <Button
                  variant="outline"
                  type="button"
                  className="w-full gap-2 font-medium active:scale-[0.98] transition-all hover:bg-accent/60"
                  onClick={signInWithGoogle}
                  disabled={isSubmitting || isGoogleLoading || !isGoogleAvailable}
                >
                  {isGoogleLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <svg className="size-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  )}
                  <span>{t('continueWithGoogle')}</span>
                </Button>
              </Field>

              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                {t('orContinueWith')}
              </FieldSeparator>

              <Field>
                <FieldLabel htmlFor="register-name">{t('fullName')}</FieldLabel>
                <Input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  placeholder={t('fullNamePlaceholder')}
                  {...register('full_name')}
                  disabled={isSubmitting}
                />
                {errors.full_name && <FieldError>{errors.full_name.message}</FieldError>}
              </Field>

              <Field>
                <FieldLabel htmlFor="register-email">{t('email')}</FieldLabel>
                <Input
                  id="register-email"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder={t('emailPlaceholder')}
                  /* Explicit physical LTR direction: email addresses are always in Latin script */
                  className="text-start [direction:ltr]"
                  {...register('email')}
                  disabled={isSubmitting}
                />
                {errors.email && <FieldError>{errors.email.message}</FieldError>}
              </Field>

              <Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="register-password">{t('password')}</FieldLabel>
                    {/* Explicit LTR group direction: password text and its trailing toggle stay aligned at the field end */}
                    <InputGroup dir="ltr" className="h-9">
                      <InputGroupInput
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        dir="ltr"
                        autoComplete="new-password"
                        placeholder={t('passwordPlaceholder')}
                        /* Explicit physical LTR direction: passwords are typed in Latin script */
                        className="text-start [direction:ltr]"
                        {...register('password')}
                        disabled={isSubmitting}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? t('hidePassword') : t('showPassword')}
                          disabled={isSubmitting}
                        >
                          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {errors.password && <FieldError>{errors.password.message}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="register-confirm-password">
                      {t('confirmPassword')}
                    </FieldLabel>
                    {/* Explicit LTR group direction: password text and its trailing toggle stay aligned at the field end */}
                    <InputGroup dir="ltr" className="h-9">
                      <InputGroupInput
                        id="register-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        dir="ltr"
                        autoComplete="new-password"
                        placeholder={t('confirmPasswordPlaceholder')}
                        /* Explicit physical LTR direction: passwords are typed in Latin script */
                        className="text-start [direction:ltr]"
                        {...register('confirmPassword')}
                        disabled={isSubmitting}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={showConfirmPassword ? t('hidePassword') : t('showPassword')}
                          disabled={isSubmitting}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {errors.confirmPassword && (
                      <FieldError>{errors.confirmPassword.message}</FieldError>
                    )}
                  </Field>
                </div>
                <FieldDescription>{t('mustBeAtLeast8Chars')}</FieldDescription>
              </Field>

              <Field>
                <Button type="submit" className="w-full active:scale-[0.98] transition-transform" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="size-4 animate-spin" />
                      <span>{t('creatingAccount')}</span>
                    </span>
                  ) : (
                    <span>{t('createAccount')}</span>
                  )}
                </Button>
                <FieldDescription className="text-center">
                  {t('alreadyHaveAccount')}{' '}
                  <Link
                    to={`/${lang}/login${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}
                    className="underline underline-offset-4 hover:text-primary font-medium"
                  >
                    {t('signIn')}
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center text-xs text-muted-foreground">
        {t('byClickingContinue')}{' '}
        <Link to={`/${lang}/terms`} className="underline underline-offset-4 hover:text-foreground">
          {t('termsOfService')}
        </Link>{' '}
        {t('and')}{' '}
        <Link to={`/${lang}/privacy`} className="underline underline-offset-4 hover:text-foreground">
          {t('privacyPolicy')}
        </Link>
        .
      </FieldDescription>
    </div>
  )
}
