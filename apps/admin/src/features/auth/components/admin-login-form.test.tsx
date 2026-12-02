import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import * as useAdminAuthModule from '../hooks/use-admin-auth'
import { AdminLoginForm } from './admin-login-form'

describe('AdminLoginForm', () => {
  const mockLogin = vi.fn()
  const mockSetupEnrollment = vi.fn()
  const mockConfirmEnrollment = vi.fn()
  const mockVerifyMfa = vi.fn()
  const mockClearMfaChallenge = vi.fn()

  beforeEach(() => {
    vi.restoreAllMocks()
    mockLogin.mockReset()
    mockSetupEnrollment.mockReset()
    mockConfirmEnrollment.mockReset()
    mockVerifyMfa.mockReset()
    mockClearMfaChallenge.mockReset()

    vi.spyOn(useAdminAuthModule, 'useAdminAuth').mockReturnValue({
      login: mockLogin,
      setupAdminMfaEnrollment: mockSetupEnrollment,
      confirmAdminMfaEnrollment: mockConfirmEnrollment,
      verifyAdminMfa: mockVerifyMfa,
      clearMfaChallenge: mockClearMfaChallenge,
      mfaChallenge: null,
      logout: vi.fn(),
      isAuthenticated: false,
      isLoading: false,
      isInitializing: false,
      user: null,
      role: null,
      refreshProfile: vi.fn(),
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  function renderLogin() {
    return render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/en/login']}>
          <Routes>
            <Route path="/:lang/login" element={<AdminLoginForm />} />
            <Route path="/:lang" element={<div>Dashboard Home</div>} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    )
  }

  it('displays localized permission denied alert for non-admin token errors', async () => {
    mockLogin.mockRejectedValueOnce(
      new ApiClientError(403, 'PERMISSION_DENIED', 'Access denied: not an administrator token')
    )

    renderLogin()

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'operator@muftahy.test' },
    })
    fireEvent.change(screen.getByPlaceholderText(/••••••••|password/i), {
      target: { value: 'OperatorPass123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toBeInTheDocument()
  })

  it('displays localized authentication failed alert on invalid credentials', async () => {
    mockLogin.mockRejectedValueOnce(
      new ApiClientError(401, 'AUTHENTICATION_FAILED', 'Invalid email or password')
    )

    renderLogin()

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'operator@muftahy.test' },
    })
    fireEvent.change(screen.getByPlaceholderText(/••••••••|password/i), {
      target: { value: 'WrongPassword123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(i18n.t('auth:errors.AUTHENTICATION_FAILED'))
  })

  it('locks submit button with a live retry countdown on 429 RATE_LIMIT_EXCEEDED', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mockLogin.mockRejectedValueOnce(
      new ApiClientError(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests', undefined, 5)
    )

    renderLogin()

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'operator@muftahy.test' },
    })
    fireEvent.change(screen.getByPlaceholderText(/••••••••|password/i), {
      target: { value: 'OperatorPass123!' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    })

    expect(screen.getByRole('alert')).toBeInTheDocument()
    const disabledButton = await screen.findByRole('button', { name: /5/ })
    expect(disabledButton).toBeDisabled()

    await act(async () => {
      vi.advanceTimersByTime(5000)
    })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled()
    })
  })

  it('renders storefront link and keeps email and password fields LTR with trailing toggle', () => {
    renderLogin()

    const emailInput = screen.getByLabelText(/email/i)
    const passwordInput = screen.getByLabelText(/^password$/i)
    expect(emailInput).toHaveAttribute('dir', 'ltr')
    expect(passwordInput).toHaveAttribute('dir', 'ltr')
    expect(passwordInput.closest('[data-slot="input-group"]')).toHaveAttribute('dir', 'ltr')

    const storeLink = screen.getByRole('link', { name: /visit the storefront/i })
    expect(storeLink).toBeInTheDocument()
    expect(storeLink.getAttribute('href')).toMatch(/\/en$/)
  })

  it('transitions to 6-digit MFA verification step and submits challenge_token + code', async () => {
    mockLogin.mockResolvedValueOnce({
      mfa_required: true,
      mfa_enrollment_required: false,
      challenge_token: 'chal-verify-1',
      expires_in: 300,
    })
    mockVerifyMfa.mockResolvedValueOnce(undefined)

    renderLogin()

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'operator@muftahy.test' },
    })
    fireEvent.change(screen.getByPlaceholderText(/••••••••|password/i), {
      target: { value: 'OperatorPass123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    const otpInput = await screen.findByLabelText(/6-digit authentication code/i)
    expect(otpInput).toHaveAttribute('id', 'admin-mfa-code')

    fireEvent.change(otpInput, { target: { value: '123456' } })
    fireEvent.click(screen.getByRole('button', { name: /verify code/i }))

    await waitFor(() => {
      expect(mockVerifyMfa).toHaveBeenCalledWith({
        challenge_token: 'chal-verify-1',
        code: '123456',
      })
    })
    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument()
  })

  it('renders QR code SVG and Base32 secret during first-login MFA enrollment', async () => {
    mockLogin.mockResolvedValueOnce({
      mfa_required: true,
      mfa_enrollment_required: true,
      challenge_token: 'chal-enroll-1',
      expires_in: 300,
    })
    mockSetupEnrollment.mockResolvedValueOnce({
      secret: 'JBSWY3DPEHPK3PXP',
      otpauth_uri: 'otpauth://totp/SouqMuftah:operator@muftahy.test?secret=JBSWY3DPEHPK3PXP',
    })
    mockConfirmEnrollment.mockResolvedValueOnce(undefined)

    const { container } = renderLogin()

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'operator@muftahy.test' },
    })
    fireEvent.change(screen.getByPlaceholderText(/••••••••|password/i), {
      target: { value: 'OperatorPass123!' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('JBSWY3DPEHPK3PXP')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeInTheDocument()

    const otpInput = screen.getByRole('textbox')
    fireEvent.change(otpInput, { target: { value: '654321' } })
    fireEvent.click(screen.getByRole('button', { name: /verify & enable 2fa/i }))

    await waitFor(() => {
      expect(mockConfirmEnrollment).toHaveBeenCalledWith({
        challenge_token: 'chal-enroll-1',
        code: '654321',
      })
    })
    expect(await screen.findByText('Dashboard Home')).toBeInTheDocument()
  })
})
