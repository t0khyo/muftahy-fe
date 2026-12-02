import * as React from 'react'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '../../../lib/zod-resolver'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowRight, Check } from 'lucide-react'
import { z } from 'zod'
import { passwordSchema } from '@workspace/domain/schemas/auth'
import { getAuthService } from '@workspace/api/factory'
import { cn } from '@workspace/ui/lib/utils'
import { Button } from '@workspace/ui/components/button'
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@workspace/ui/components/input-group'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@workspace/ui/components/input-otp'
import { toast } from '@workspace/ui/components/sonner'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { RecoverySteps } from './recovery-steps'

interface OtpStepInput {
  code: string
}

interface NewPasswordStepInput {
  new_password: string
  confirm_password: string
}

export interface ResetPasswordConfirmFormProps {
  email: string
  onChangeEmail?: () => void
  onResetComplete?: () => void
}

export function ResetPasswordConfirmForm({
  email,
  onChangeEmail,
  onResetComplete,
}: ResetPasswordConfirmFormProps) {
  const { t } = useTranslation('auth')
  const { lang = 'ar' } = useParams<{ lang: string }>()

  const [subStep, setSubStep] = React.useState<'otp' | 'password'>('otp')
  const [verifiedCode, setVerifiedCode] = React.useState('')
  const [otpToken, setOtpToken] = React.useState<string | null>(null)
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [isSuccess, setIsSuccess] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isResending, setIsResending] = React.useState(false)
  const [resendCooldown, setResendCooldown] = React.useState(60)
  const isVerifyingRef = React.useRef(false)

  const authService = React.useMemo(() => getAuthService('storefront'), [])

  React.useEffect(() => {
    const targetId = subStep === 'otp' ? 'otp-input' : 'new-password'
    const frame = requestAnimationFrame(() => {
      document.getElementById(targetId)?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [subStep])

  const otpStepSchema = React.useMemo(
    () =>
      z.object({
        code: z.string().length(6, t('errors.otpRequired')),
      }),
    [t]
  )

  const newPasswordStepSchema = React.useMemo(
    () =>
      z
        .object({
          new_password: passwordSchema,
          confirm_password: z.string().min(1, t('errors.passwordTooShort')),
        })
        .refine((data) => data.new_password === data.confirm_password, {
          message: t('errors.passwordMismatch'),
          path: ['confirm_password'],
        }),
    [t]
  )

  const otpForm = useForm<OtpStepInput>({
    resolver: zodResolver(otpStepSchema),
    defaultValues: {
      code: '',
    },
  })

  const passwordForm = useForm<NewPasswordStepInput>({
    resolver: zodResolver(newPasswordStepSchema),
    defaultValues: {
      new_password: '',
      confirm_password: '',
    },
  })

  const [watchedPassword = '', watchedConfirmPassword = ''] = useWatch({
    control: passwordForm.control,
    name: ['new_password', 'confirm_password'],
  })

  const hasMinLength = watchedPassword.length >= 8
  const passwordsMatch = hasMinLength && watchedPassword === watchedConfirmPassword

  React.useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  const onResend = async () => {
    if (resendCooldown > 0 || isResending) return
    setServerError(null)
    otpForm.reset({ code: '' })
    otpForm.clearErrors('code')
    setIsResending(true)
    try {
      await authService.requestPasswordReset({ email })
      setResendCooldown(60)
      toast.success(t('codeResent'))
      requestAnimationFrame(() => {
        document.getElementById('otp-input')?.focus()
      })
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isNetworkError) {
          setServerError(t('errors.NETWORK_ERROR'))
        } else if (err.status === 429 || err.errorCode === 'OTP_COOLDOWN_ACTIVE') {
          const waitSeconds = err.retryAfter ?? 60
          setResendCooldown(waitSeconds)
          setServerError(t('errors.RATE_LIMIT_EXCEEDED', { seconds: waitSeconds }))
        } else {
          setServerError(err.message || t('errors.GENERIC_ERROR'))
        }
      } else {
        setServerError(t('errors.GENERIC_ERROR'))
      }
    } finally {
      setIsResending(false)
    }
  }

  const onVerifyOtp = async (data: OtpStepInput) => {
    if (isVerifyingRef.current) return
    isVerifyingRef.current = true
    setServerError(null)
    setIsSubmitting(true)

    try {
      const response = await authService.verifyOtp({
        email,
        code: data.code,
        purpose: 'password_reset',
      })
      setVerifiedCode(data.code)
      setOtpToken(response.otp_token ?? null)
      setSubStep('password')
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 429 && err.retryAfter) {
          setServerError(t('errors.RATE_LIMIT_EXCEEDED', { seconds: err.retryAfter }))
        } else if (err.errorCode === 'OTP_INVALID' || err.errorCode === 'INVALID_CREDENTIALS') {
          setServerError(t('errors.OTP_INVALID'))
        } else if (err.errorCode === 'OTP_MAX_ATTEMPTS_EXCEEDED') {
          setServerError(t('errors.OTP_MAX_ATTEMPTS_EXCEEDED'))
        } else {
          setServerError(err.message || t('errors.GENERIC_ERROR'))
        }
      } else {
        setServerError(err instanceof Error ? err.message : t('errors.GENERIC_ERROR'))
      }
    } finally {
      isVerifyingRef.current = false
      setIsSubmitting(false)
    }
  }

  const onConfirmPassword = async (data: NewPasswordStepInput) => {
    setServerError(null)
    setIsSubmitting(true)

    try {
      await authService.confirmPasswordReset(
        otpToken
          ? {
              token: otpToken,
              new_password: data.new_password,
            }
          : {
              email,
              code: verifiedCode,
              new_password: data.new_password,
            }
      )
      setIsSuccess(true)
      onResetComplete?.()
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 429 && err.retryAfter) {
          setServerError(t('errors.RATE_LIMIT_EXCEEDED', { seconds: err.retryAfter }))
        } else if (
          err.errorCode === 'INVALID_CREDENTIALS' ||
          err.errorCode === 'OTP_INVALID' ||
          err.errorCode === 'PASSWORD_RESET_INVALID'
        ) {
          setOtpToken(null)
          setVerifiedCode('')
          otpForm.reset({ code: '' })
          setSubStep('otp')
          setServerError(t('errors.OTP_INVALID'))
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

  if (isSuccess) {
    return (
      <div className="flex flex-col gap-6">
        <Card className="w-full max-w-md mx-auto gap-6 py-6 border-border/80 shadow-sm">
          <CardHeader className="px-6 text-center space-y-2">
            <RecoverySteps currentStep={4} />
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success/10 text-success mb-1">
              <CheckCircle2 className="size-6" />
            </div>
            <CardTitle className="text-xl font-bold tracking-tight font-heading">
              {t('resetSuccess')}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <Button
              nativeButton={false}
              render={<Link to={`/${lang}/login`} />}
              className="h-10 w-full active:scale-[0.98] transition-transform"
            >
              {t('signIn')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentStep = subStep === 'otp' ? 2 : 3

  return (
    <div className="flex flex-col gap-6">
      <Card className="w-full max-w-md mx-auto gap-6 py-6 border-border/80 shadow-sm">
        <CardHeader className="px-6 text-center space-y-2">
          <RecoverySteps currentStep={currentStep} />

          {subStep === 'otp' ? (
            <>
              <CardTitle className="text-xl font-bold tracking-tight font-heading">
                {t('enterOtp')}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground flex flex-col items-center gap-2">
                <span>{t('otpDescription', { email: '' }).trim()}</span>
                <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground">
                  <bdi dir="ltr">{email}</bdi>
                </span>
              </CardDescription>
            </>
          ) : (
            <>
              <CardTitle className="text-xl font-bold tracking-tight font-heading">
                {t('newPasswordTitle')}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {t('newPasswordDescription')}
              </CardDescription>
            </>
          )}
        </CardHeader>

        <CardContent className="px-6">
        {serverError && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="size-4" />
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        {subStep === 'otp' ? (
          <form onSubmit={(event) => void otpForm.handleSubmit(onVerifyOtp)(event)}>
            <FieldGroup>
              <Field className="items-center">
                <FieldLabel htmlFor="otp-input" className="self-start">
                  {t('enterOtp')}
                </FieldLabel>
                <Controller
                  name="code"
                  control={otpForm.control}
                  render={({ field }) => (
                    <div dir="ltr" className="my-2 flex justify-center tabular-nums">
                      <InputOTP
                        id="otp-input"
                        maxLength={6}
                        value={field.value}
                        onChange={(value) => {
                          field.onChange(value)
                          if (/^\d{6}$/.test(value) && !isVerifyingRef.current) {
                            void otpForm.handleSubmit(onVerifyOtp)()
                          }
                        }}
                        disabled={isSubmitting}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className="size-11 text-base font-semibold" />
                          <InputOTPSlot index={1} className="size-11 text-base font-semibold" />
                          <InputOTPSlot index={2} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                        <InputOTPSeparator className="px-1 text-muted-foreground/60" />
                        <InputOTPGroup>
                          <InputOTPSlot index={3} className="size-11 text-base font-semibold" />
                          <InputOTPSlot index={4} className="size-11 text-base font-semibold" />
                          <InputOTPSlot index={5} className="size-11 text-base font-semibold" />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                  )}
                />
                {otpForm.formState.errors.code && (
                  <FieldError>{otpForm.formState.errors.code.message}</FieldError>
                )}
              </Field>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <span className="tabular-nums">
                  {resendCooldown > 0
                    ? t('resendCooldown', { seconds: resendCooldown })
                    : ''}
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 h-auto text-xs"
                  onClick={onResend}
                  disabled={resendCooldown > 0 || isSubmitting || isResending}
                >
                  {t('resendCode')}
                </Button>
              </div>

              <Field>
                <div className={onChangeEmail ? 'grid grid-cols-2 gap-3' : 'flex flex-col'}>
                  {onChangeEmail && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={onChangeEmail}
                      disabled={isSubmitting}
                      className="h-10 w-full active:scale-[0.98] transition-transform"
                    >
                      {t('wizardBack')}
                    </Button>
                  )}
                  <Button
                    type="submit"
                    className="h-10 w-full active:scale-[0.98] transition-transform"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" />
                        <span>{t('verifyingCode')}</span>
                      </span>
                    ) : (
                      <span>{t('verifyCodeButton')}</span>
                    )}
                  </Button>
                </div>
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
        ) : (
          <form onSubmit={passwordForm.handleSubmit(onConfirmPassword)}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="new-password">{t('newPassword')}</FieldLabel>
                {/* Explicit LTR group direction: password text and its trailing toggle stay aligned at the field end */}
                <InputGroup dir="ltr" className="h-10">
                  <InputGroupInput
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    placeholder={t('passwordPlaceholder')}
                    /* Explicit physical LTR direction: passwords are typed in Latin script */
                    className="text-start [direction:ltr]"
                    {...passwordForm.register('new_password')}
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
                {passwordForm.formState.errors.new_password && (
                  <FieldError>{passwordForm.formState.errors.new_password.message}</FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="confirm-new-password">{t('confirmPassword')}</FieldLabel>
                {/* Explicit LTR group direction: password text and its trailing toggle stay aligned at the field end */}
                <InputGroup dir="ltr" className="h-10">
                  <InputGroupInput
                    id="confirm-new-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    dir="ltr"
                    autoComplete="new-password"
                    placeholder={t('confirmPasswordPlaceholder')}
                    /* Explicit physical LTR direction: passwords are typed in Latin script */
                    className="text-start [direction:ltr]"
                    {...passwordForm.register('confirm_password')}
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
                {passwordForm.formState.errors.confirm_password && (
                  <FieldError>
                    {passwordForm.formState.errors.confirm_password.message}
                  </FieldError>
                )}
              </Field>

              {/* Quiet live password feedback */}
              <ul className="space-y-1.5 text-xs" aria-live="polite">
                <li
                  data-met={hasMinLength}
                  className={cn(
                    'flex items-center gap-2 transition-colors',
                    hasMinLength ? 'text-success font-medium' : 'text-muted-foreground'
                  )}
                >
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('passwordRuleLength')}</span>
                </li>
                <li
                  data-met={passwordsMatch}
                  className={cn(
                    'flex items-center gap-2 transition-colors',
                    passwordsMatch ? 'text-success font-medium' : 'text-muted-foreground'
                  )}
                >
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('passwordRuleMatch')}</span>
                </li>
              </ul>

              <Field>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setServerError(null)
                      setSubStep('otp')
                    }}
                    disabled={isSubmitting}
                    className="h-10 w-full active:scale-[0.98] transition-transform"
                  >
                    {t('wizardBack')}
                  </Button>
                  <Button
                    type="submit"
                    className="h-10 w-full active:scale-[0.98] transition-transform"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin" />
                        <span>{t('submitting')}</span>
                      </span>
                    ) : (
                      <span>{t('verifyAndReset')}</span>
                    )}
                  </Button>
                </div>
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
        )}
      </CardContent>
    </Card>
    </div>
  )
}
