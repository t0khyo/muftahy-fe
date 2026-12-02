import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getAuthService } from '@workspace/api/factory'
import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@workspace/ui/components/dialog'
import { Alert, AlertDescription } from '@workspace/ui/components/alert'
import { Field, FieldGroup, FieldLabel } from '@workspace/ui/components/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@workspace/ui/components/input-otp'
import { toast } from '@workspace/ui/components/sonner'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'

export interface VerifyEmailDialogProps {
  email: string
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSuccess?: () => void
}

export function VerifyEmailDialog({ email, trigger, open, onOpenChange, onSuccess }: VerifyEmailDialogProps) {
  const { t } = useTranslation('auth')
  const [code, setCode] = React.useState('')
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [isSuccess, setIsSuccess] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isResending, setIsResending] = React.useState(false)
  const [cooldown, setCooldown] = React.useState(0)
  const isVerifyingRef = React.useRef(false)

  const authService = React.useMemo(() => getAuthService('storefront'), [])

  React.useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleSendCode = async () => {
    if (cooldown > 0 || isResending) return
    setServerError(null)
    setCode('')
    setIsResending(true)
    try {
      await authService.requestOtp({ email, purpose: 'verification' })
      setCooldown(60)
      toast.success(t('codeResent'))
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isNetworkError) {
          setServerError(t('errors.NETWORK_ERROR'))
        } else if (err.status === 429 || err.errorCode === 'OTP_COOLDOWN_ACTIVE') {
          const waitSeconds = err.retryAfter ?? 60
          setCooldown(waitSeconds)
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

  const handleVerify = async (otpValue = code) => {
    if (otpValue.length !== 6 || isVerifyingRef.current) return
    isVerifyingRef.current = true
    setServerError(null)
    setIsSubmitting(true)

    try {
      await authService.verifyOtp({ email, code: otpValue, purpose: 'verification' })
      setIsSuccess(true)
      onSuccess?.()
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isNetworkError) {
          setServerError(t('errors.NETWORK_ERROR'))
        } else if (err.status === 429 || err.errorCode === 'RATE_LIMIT_EXCEEDED') {
          setServerError(t('errors.RATE_LIMIT_EXCEEDED', { seconds: err.retryAfter ?? 60 }))
        } else if (err.errorCode === 'INVALID_CREDENTIALS' || err.errorCode === 'OTP_INVALID') {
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
      setIsSubmitting(false)
      isVerifyingRef.current = false
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger as React.ReactElement} />}
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader className="text-center items-center space-y-2">
          <DialogTitle className="text-xl font-bold tracking-tight font-heading">
            {t('verifyEmailTitle')}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground flex flex-col items-center gap-2">
            <span>{t('otpDescription', { email: '' }).trim()}</span>
            <span className="inline-flex items-center rounded-md border border-border/70 bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground max-w-full truncate">
              <bdi dir="ltr" className="truncate">{email}</bdi>
            </span>
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-6 space-y-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="size-6" />
            </div>
            <p className="text-sm font-medium">{t('emailVerified')}</p>
          </div>
        ) : (
          <div className="pt-2">
            {serverError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="size-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <FieldGroup>
              <Field className="items-center">
                <FieldLabel htmlFor="verify-email-otp" className="self-start">
                  {t('enterOtp')}
                </FieldLabel>
                <div dir="ltr" className="my-2 flex justify-center tabular-nums">
                  <InputOTP
                    id="verify-email-otp"
                    maxLength={6}
                    value={code}
                    onChange={(val) => {
                      setCode(val)
                      if (/^\d{6}$/.test(val)) {
                        void handleVerify(val)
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
              </Field>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <span className="tabular-nums">
                  {cooldown > 0 ? t('resendCooldown', { seconds: cooldown }) : ''}
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 h-auto text-xs"
                  onClick={handleSendCode}
                  disabled={cooldown > 0 || isSubmitting || isResending}
                >
                  {t('resendCode')}
                </Button>
              </div>

              <Button
                type="button"
                className="h-10 w-full active:scale-[0.98] transition-transform"
                onClick={() => void handleVerify()}
                disabled={code.length !== 6 || isSubmitting}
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
            </FieldGroup>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
