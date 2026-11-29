import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import { ForgotPasswordRoute } from './forgot-password-route'

const mockRequestPasswordReset = vi.fn()
const mockVerifyOtp = vi.fn()
const mockConfirmPasswordReset = vi.fn()

vi.mock('@workspace/api/factory', () => ({
  getAuthService: () => ({
    requestPasswordReset: mockRequestPasswordReset,
    verifyOtp: mockVerifyOtp,
    confirmPasswordReset: mockConfirmPasswordReset,
  }),
}))

function renderForgotPasswordRoute(initialRoute = '/en/forgot-password') {
  const lang = initialRoute.startsWith('/ar') ? 'ar' : 'en'
  i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

  return render(
    <I18nextProvider i18n={i18n}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/:lang/forgot-password" element={<ForgotPasswordRoute />} />
          <Route path="/:lang/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </I18nextProvider>
  )
}

describe('ForgotPasswordRoute (3-step recovery wizard)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    if (typeof document.elementFromPoint !== 'function') {
      document.elementFromPoint = () => null
    }
    mockRequestPasswordReset.mockResolvedValue({ message: 'sent' })
    mockVerifyOtp.mockResolvedValue({ message: 'verified', otp_token: 'mock-reset-jwt' })
    mockConfirmPasswordReset.mockResolvedValue({ status: 'success', message: 'updated' })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders Step 1 in Arabic RTL with 3-step indicators, LTR email input, and trailing end-aligned arrow', () => {
    renderForgotPasswordRoute('/ar/forgot-password')

    const stepItems = document.querySelectorAll('[data-slot="step-item"]')
    expect(stepItems).toHaveLength(3)
    expect(stepItems[0]).toHaveAttribute('data-state', 'active')
    expect(stepItems[1]).toHaveAttribute('data-state', 'inactive')
    expect(stepItems[2]).toHaveAttribute('data-state', 'inactive')

    const emailInput = screen.getByLabelText(/البريد الإلكتروني/i)
    expect(emailInput).toHaveAttribute('dir', 'ltr')

    const backToSignInLink = screen.getByRole('link', { name: /العودة لتسجيل الدخول/i })
    expect(backToSignInLink.lastElementChild?.tagName.toLowerCase()).toBe('svg')
    expect(document.querySelector('[data-slot="card-footer"]')).toBeNull()
  })

  it('progresses through Step 1 -> Step 2 (Back preserves email) -> Step 3 (New Password) -> Complete', async () => {
    renderForgotPasswordRoute('/ar/forgot-password')

    // Step 1: Enter email and submit (1st call to requestPasswordReset)
    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/i), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /إرسال رمز التحقق/i }))

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledTimes(1)
      expect(mockRequestPasswordReset).toHaveBeenCalledWith({ email: 'customer@example.com' })
    })

    // Step 2: Verify Code (Step 1 is now completed)
    expect(await screen.findByText(/تأكيد الرمز/i)).toBeInTheDocument()
    let stepItems = document.querySelectorAll('[data-slot="step-item"]')
    expect(stepItems[0]).toHaveAttribute('data-state', 'completed')
    expect(stepItems[1]).toHaveAttribute('data-state', 'active')
    expect(stepItems[2]).toHaveAttribute('data-state', 'inactive')

    const emailBdi = screen.getByText('customer@example.com')
    expect(emailBdi.tagName.toLowerCase()).toBe('bdi')
    expect(emailBdi).toHaveAttribute('dir', 'ltr')

    // Back returns to Step 1 with email preserved, and re-submitting same email skips duplicate OTP request
    fireEvent.click(screen.getByRole('button', { name: /رجوع/i }))
    expect(await screen.findByRole('button', { name: /إرسال رمز التحقق/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/البريد الإلكتروني/i)).toHaveValue('customer@example.com')

    // Proceed forward again to Step 2 (reuses existing OTP session without calling requestPasswordReset a second time)
    fireEvent.click(screen.getByRole('button', { name: /إرسال رمز التحقق/i }))
    await screen.findByRole('button', { name: /تأكيد الرمز/i })
    expect(mockRequestPasswordReset).toHaveBeenCalledTimes(1)
    expect(document.querySelector('[data-slot="input-otp-separator"]')).toBeInTheDocument()

    // Entering 6 digits auto-submits OTP verification
    const otpInput = document.getElementById('otp-input') as HTMLInputElement
    fireEvent.change(otpInput, { target: { value: '123456' } })

    await waitFor(() => {
      expect(mockVerifyOtp).toHaveBeenCalledTimes(1)
      expect(mockVerifyOtp).toHaveBeenCalledWith({
        email: 'customer@example.com',
        code: '123456',
        purpose: 'password_reset',
      })
    })

    // Step 3: Set New Password (Steps 1 & 2 are now completed)
    expect(await screen.findByText(/تعيين كلمة مرور جديدة/i)).toBeInTheDocument()
    stepItems = document.querySelectorAll('[data-slot="step-item"]')
    expect(stepItems[0]).toHaveAttribute('data-state', 'completed')
    expect(stepItems[1]).toHaveAttribute('data-state', 'completed')
    expect(stepItems[2]).toHaveAttribute('data-state', 'active')

    const newPasswordInput = screen.getByLabelText(/كلمة المرور الجديدة/i)
    const confirmPasswordInput = screen.getByLabelText(/تأكيد كلمة المرور/i)
    expect(newPasswordInput).toHaveAttribute('dir', 'ltr')
    expect(newPasswordInput.closest('[data-slot="input-group"]')).toHaveAttribute('dir', 'ltr')
    expect(confirmPasswordInput.closest('[data-slot="input-group"]')).toHaveAttribute('dir', 'ltr')

    const toggleButtons = screen.getAllByRole('button', { name: /إظهار كلمة المرور/i })
    expect(toggleButtons).toHaveLength(2)
    fireEvent.click(toggleButtons[0]!)
    expect(newPasswordInput).toHaveAttribute('type', 'text')
    expect(confirmPasswordInput).toHaveAttribute('type', 'password')

    const lengthRule = screen.getByText(/8 أحرف على الأقل/i).closest('li')
    const matchRule = screen.getByText(/تطابق كلمتي المرور/i).closest('li')
    expect(lengthRule).toHaveAttribute('data-met', 'false')
    expect(matchRule).toHaveAttribute('data-met', 'false')

    fireEvent.change(newPasswordInput, { target: { value: 'StrongPass123!' } })
    expect(lengthRule).toHaveAttribute('data-met', 'true')
    expect(matchRule).toHaveAttribute('data-met', 'false')

    fireEvent.change(confirmPasswordInput, { target: { value: 'StrongPass123!' } })
    expect(matchRule).toHaveAttribute('data-met', 'true')

    fireEvent.click(screen.getByRole('button', { name: /حفظ كلمة المرور/i }))

    await waitFor(() => {
      expect(mockConfirmPasswordReset).toHaveBeenCalledWith({
        token: 'mock-reset-jwt',
        new_password: 'StrongPass123!',
      })
    })

    expect(await screen.findByText(/تم تحديث كلمة المرور بنجاح/i)).toBeInTheDocument()
    expect(document.querySelector('[data-slot="card-footer"]')).toBeNull()
    stepItems = document.querySelectorAll('[data-slot="step-item"]')
    expect(stepItems[0]).toHaveAttribute('data-state', 'completed')
    expect(stepItems[1]).toHaveAttribute('data-state', 'completed')
    expect(stepItems[2]).toHaveAttribute('data-state', 'completed')
  })

  it('shows OTP_INVALID error on Step 2 without misleading generic error title', async () => {
    mockVerifyOtp.mockRejectedValue(
      new ApiClientError(400, 'OTP_INVALID', 'Invalid verification code')
    )

    renderForgotPasswordRoute('/en/forgot-password')

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /send verification code/i }))

    await screen.findByRole('button', { name: /verify code/i })

    const otpInput = document.getElementById('otp-input') as HTMLInputElement
    fireEvent.change(otpInput, { target: { value: '123456' } })

    expect(
      await screen.findByText(/the verification code is incorrect or has expired/i)
    ).toBeInTheDocument()
    expect(screen.queryByText(/an unexpected error occurred/i)).not.toBeInTheDocument()
  })

  it('recovers gracefully back to Step 2 if Step 3 reset token is rejected as expired/used', async () => {
    mockConfirmPasswordReset.mockRejectedValue(
      new ApiClientError(400, 'OTP_INVALID', 'Invalid or expired reset token')
    )

    renderForgotPasswordRoute('/en/forgot-password')

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /send verification code/i }))

    await screen.findByRole('button', { name: /verify code/i })
    const otpInput = document.getElementById('otp-input') as HTMLInputElement
    fireEvent.change(otpInput, { target: { value: '123456' } })

    const newPasswordInput = await screen.findByLabelText(/new password/i)
    const confirmPasswordInput = screen.getByLabelText(/confirm password/i)
    fireEvent.change(newPasswordInput, { target: { value: 'StrongPass123!' } })
    fireEvent.change(confirmPasswordInput, { target: { value: 'StrongPass123!' } })
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }))

    // Returns to Step 2 with OTP_INVALID alert so user can request/enter a fresh code
    expect(await screen.findByRole('button', { name: /verify code/i })).toBeInTheDocument()
    expect(
      await screen.findByText(/the verification code is incorrect or has expired/i)
    ).toBeInTheDocument()
  })

  it('clears OTP input and error on resend and localizes OTP validation errors in Arabic', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mockVerifyOtp.mockRejectedValue(
      new ApiClientError(400, 'OTP_INVALID', 'Invalid verification code')
    )

    renderForgotPasswordRoute('/ar/forgot-password')

    fireEvent.change(screen.getByLabelText(/البريد الإلكتروني/i), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: /إرسال رمز التحقق/i }))

    const verifyButton = await screen.findByRole('button', { name: /تأكيد الرمز/i })

    // Incomplete OTP shows localized Arabic error (not English)
    fireEvent.click(verifyButton)
    expect(
      await screen.findByText(/يجب أن يتكون رمز التحقق من 6 أرقام/i)
    ).toBeInTheDocument()

    // Enter invalid 6-digit OTP -> server error alert appears
    const otpInput = document.getElementById('otp-input') as HTMLInputElement
    fireEvent.change(otpInput, { target: { value: '123456' } })
    expect(
      await screen.findByText(/رمز التحقق غير صحيح أو انتهت صلاحيته/i)
    ).toBeInTheDocument()

    // Advance 60s cooldown so Resend button becomes enabled
    await act(async () => {
      await vi.advanceTimersByTimeAsync(61_000)
    })

    const resendButton = screen.getByRole('button', { name: /إعادة إرسال الرمز/i })
    await waitFor(() => {
      expect(resendButton).toBeEnabled()
    })
    fireEvent.click(resendButton)

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledTimes(2)
    })

    // OTP input and error alert are cleared
    expect((document.getElementById('otp-input') as HTMLInputElement).value).toBe('')
    expect(
      screen.queryByText(/رمز التحقق غير صحيح أو انتهت صلاحيته/i)
    ).not.toBeInTheDocument()
  })
})
