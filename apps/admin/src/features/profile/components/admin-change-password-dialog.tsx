import * as React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { z } from 'zod'
import { zodResolver } from '../../../lib/zod-resolver'
import { getAuthService } from '@workspace/api/factory'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { formatNumber } from '@workspace/domain/formatters/number'
import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@workspace/ui/components/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/components/field'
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
import { FormErrorAlert } from '../../../components/feedback/form-error-alert'
import { resolveApiError } from '../../../lib/api-feedback'
import { useAdminAuth } from '../../auth/hooks/use-admin-auth'

export interface AdminChangePasswordDialogProps {
  email: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface ChangePasswordFormValues {
  current_password: string
  new_password: string
  confirmPassword: string
  totp_code: string
}

export function AdminChangePasswordDialog({
  email,
  open,
  onOpenChange,
}: AdminChangePasswordDialogProps) {
  const { lang = 'en' } = useParams<{ lang: string }>()
  const { t, i18n } = useTranslation(['admin', 'auth'])
  const navigate = useNavigate()
  const { logout } = useAdminAuth()
  const authService = React.useMemo(() => getAuthService('admin'), [])

  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false)
  const [showNewPassword, setShowNewPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [retrySeconds, setRetrySeconds] = React.useState<number | null>(null)

  const formSchema = React.useMemo(
    () =>
      z
        .object({
          current_password: z
            .string()
            .min(1, t('admin:profile.currentPasswordRequired'))
            .max(128),
          new_password: z
            .string()
            .min(8, t('auth:errors.passwordTooShort'))
            .max(128),
          confirmPassword: z.string().min(1, t('auth:errors.confirmPasswordRequired')),
          totp_code: z.string().regex(/^\d{6}$/, t('auth:errors.otpRequired')),
        })
        .refine((data) => data.new_password === data.confirmPassword, {
          message: t('auth:errors.passwordMismatch'),
          path: ['confirmPassword'],
        })
        .refine((data) => data.new_password !== data.current_password, {
          message: t('admin:profile.passwordSameAsCurrent'),
          path: ['new_password'],
        }),
    [t],
  )

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirmPassword: '',
      totp_code: '',
    },
  })

  React.useEffect(() => {
    if (retrySeconds === null || retrySeconds <= 0) return
    const timer = setInterval(() => {
      setRetrySeconds((prev) => (prev && prev > 1 ? prev - 1 : null))
    }, 1000)
    return () => clearInterval(timer)
  }, [retrySeconds])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      reset()
      setServerError(null)
      setRetrySeconds(null)
      setShowCurrentPassword(false)
      setShowNewPassword(false)
      setShowConfirmPassword(false)
    }
    onOpenChange(nextOpen)
  }

  const onSubmit = async (data: ChangePasswordFormValues) => {
    if (retrySeconds !== null) return
    setServerError(null)

    try {
      await authService.adminPasswordReset({
        current_password: data.current_password,
        new_password: data.new_password,
        totp_code: data.totp_code,
      })

      handleOpenChange(false)
      await logout()
      toast.success(t('admin:profile.changePasswordSuccess'))
      const emailQuery = email ? `?email=${encodeURIComponent(email)}` : ''
      navigate(`/${lang}/login${emailQuery}`, { replace: true })
    } catch (err) {
      if (err instanceof ApiClientError && err.errorCode === 'AUTHENTICATION_FAILED') {
        setServerError(t('admin:profile.incorrectCurrentPassword'))
        return
      }

      const resolved = resolveApiError(err, 'auth:errors.GENERIC_ERROR')
      if (resolved.isRateLimited) {
        setRetrySeconds(resolved.retryAfter ?? 60)
      }
      if (resolved.errorCode === 'MFA_INVALID_CODE') {
        setValue('totp_code', '')
      }
      setServerError(resolved.message)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-start">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <KeyRound className="size-4" />
            </div>
            <DialogTitle className="text-lg font-bold">
              {t('admin:profile.changePasswordTitle')}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            {t('admin:profile.changePasswordDesc')}
          </DialogDescription>
        </DialogHeader>

        <FormErrorAlert clientError={serverError} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="gap-4">
            <Field data-invalid={!!errors.current_password} className="space-y-1.5 text-start">
              <FieldLabel htmlFor="admin-current-password" className="text-xs font-medium">
                {t('admin:profile.currentPassword')}
              </FieldLabel>
              {/* Explicit LTR group direction: passwords are typed in Latin script */}
              <InputGroup dir="ltr" className="h-9">
                <InputGroupInput
                  id="admin-current-password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  placeholder={t('admin:profile.currentPasswordPlaceholder')}
                  className="text-start [direction:ltr] text-sm"
                  {...register('current_password')}
                  disabled={isSubmitting || retrySeconds !== null}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={
                      showCurrentPassword ? t('auth:hidePassword') : t('auth:showPassword')
                    }
                  >
                    {showCurrentPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.current_password && (
                <FieldError>{errors.current_password.message}</FieldError>
              )}
            </Field>

            <Field data-invalid={!!errors.new_password} className="space-y-1.5 text-start">
              <FieldLabel htmlFor="admin-new-password" className="text-xs font-medium">
                {t('admin:profile.newPassword')}
              </FieldLabel>
              {/* Explicit LTR group direction: passwords are typed in Latin script */}
              <InputGroup dir="ltr" className="h-9">
                <InputGroupInput
                  id="admin-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  placeholder={t('admin:profile.newPasswordPlaceholder')}
                  className="text-start [direction:ltr] text-sm"
                  {...register('new_password')}
                  disabled={isSubmitting || retrySeconds !== null}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? t('auth:hidePassword') : t('auth:showPassword')}
                  >
                    {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              <p className="text-[11px] text-muted-foreground">
                {t('admin:profile.newPasswordHint')}
              </p>
              {errors.new_password && <FieldError>{errors.new_password.message}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.confirmPassword} className="space-y-1.5 text-start">
              <FieldLabel htmlFor="admin-confirm-new-password" className="text-xs font-medium">
                {t('admin:profile.confirmNewPassword')}
              </FieldLabel>
              {/* Explicit LTR group direction: passwords are typed in Latin script */}
              <InputGroup dir="ltr" className="h-9">
                <InputGroupInput
                  id="admin-confirm-new-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  placeholder={t('admin:profile.confirmPasswordPlaceholder')}
                  className="text-start [direction:ltr] text-sm"
                  {...register('confirmPassword')}
                  disabled={isSubmitting || retrySeconds !== null}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? t('auth:hidePassword') : t('auth:showPassword')
                    }
                  >
                    {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {errors.confirmPassword && <FieldError>{errors.confirmPassword.message}</FieldError>}
            </Field>

            <Field data-invalid={!!errors.totp_code} className="space-y-1.5 text-start">
              <FieldLabel htmlFor="admin-change-password-totp" className="text-xs font-medium">
                {t('admin:profile.totpCodeLabel')}
              </FieldLabel>
              {/* Physical LTR orientation keeps 6-digit TOTP entry left-to-right */}
              <div dir="ltr" className="flex justify-center pt-1">
                <Controller
                  control={control}
                  name="totp_code"
                  render={({ field }) => (
                    <InputOTP
                      id="admin-change-password-totp"
                      maxLength={6}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting || retrySeconds !== null}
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
                  )}
                />
              </div>
              <p className="text-[11px] text-muted-foreground text-center">
                {t('admin:profile.totpCodeHint')}
              </p>
              {errors.totp_code && <FieldError>{errors.totp_code.message}</FieldError>}
            </Field>
          </FieldGroup>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              {t('admin:common.cancel')}
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || retrySeconds !== null}
              className="min-w-32 font-medium"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  <span>{t('admin:profile.changingPassword')}</span>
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
                <span>{t('admin:profile.changePasswordSubmit')}</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

